
import { NextResponse } from "next/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { createClient as createSessionClient } from "../../lib/supabaseServer";
import { quoteOrder } from "../../lib/pricing";

const BUCKET = "payment-vouchers";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type AllowedMime = keyof typeof ALLOWED_TYPES;

export async function POST(request: Request) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let supabase: SupabaseClient<any> | null = null;
  let uploadedPath: string | null = null;

  try {
    const body = await request.json();

    const {
      items,
      orderDetails,
      totalPrice,
      paymentMethod,
      operationNumber,
      voucherUrl,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "El carrito está vacío." },
        { status: 400 }
      );
    }

    if (
      !orderDetails?.buyerName?.trim() ||
      !orderDetails?.deliveryAddress?.trim() ||
      !orderDetails?.recipientName?.trim()
    ) {
      return NextResponse.json(
        { success: false, error: "Faltan datos obligatorios para el pedido." },
        { status: 400 }
      );
    }

    // Precios oficiales: el servidor recalcula todo y no confía en lo que manda el navegador
    const quote = quoteOrder(items, orderDetails.deliveryDistrict?.trim(), Date.now());
    if (!quote.ok) {
      return NextResponse.json({ success: false, error: quote.error }, { status: 400 });
    }

    const clientTotal = Number(totalPrice);
    if (!Number.isFinite(clientTotal) || Math.abs(clientTotal - quote.total) > 0.01) {
      console.warn(
        `Pedido rechazado: total del navegador ${totalPrice} ≠ total oficial ${quote.total}`
      );
      return NextResponse.json(
        {
          success: false,
          error: `Los precios de tu carrito se actualizaron. El total correcto es S/ ${quote.total.toFixed(2)}. Recarga la página para verlo antes de pagar.`,
        },
        { status: 409 }
      );
    }

    const amount = quote.total;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { success: false, error: "Falta configurar Supabase en el servidor." },
        { status: 500 }
      );
    }

    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    let voucherPath: string | null = null;

    if (voucherUrl) {
      if (typeof voucherUrl !== "string") {
        return NextResponse.json(
          { success: false, error: "El comprobante no tiene un formato válido." },
          { status: 400 }
        );
      }

      const match = voucherUrl.match(
        /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]*={0,2})$/
      );

      if (!match) {
        return NextResponse.json(
          {
            success: false,
            error: "El comprobante debe ser una imagen JPG, PNG o WebP válida.",
          },
          { status: 400 }
        );
      }

      const mimeType = match[1] as AllowedMime;
      const base64Data = match[2];
      const buffer = Buffer.from(base64Data, "base64");

      if (
        buffer.length === 0 ||
        buffer.length > MAX_FILE_SIZE ||
        buffer.toString("base64").replace(/=+$/, "") !==
        base64Data.replace(/=+$/, "")
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "El comprobante está vacío, es inválido o supera los 5 MB.",
          },
          { status: 400 }
        );
      }

      const filePath = `orders/${randomUUID()}.${ALLOWED_TYPES[mimeType]}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, buffer, {
          contentType: mimeType,
          upsert: false,
        });

      if (uploadError) {
        console.error("Error al subir comprobante:", uploadError.message);

        return NextResponse.json(
          {
            success: false,
            error: "No se pudo guardar el comprobante. Intenta nuevamente.",
          },
          { status: 500 }
        );
      }

      uploadedPath = filePath;
      voucherPath = filePath;
    }

    const initialPaymentStatus =
      paymentMethod === "mercadopago"
        ? "pendiente_pago_online"
        : operationNumber || voucherPath
          ? "comprobante_enviado"
          : "pendiente_verificacion";

    const rawRef = orderDetails.deliveryReference?.trim() || "";
    const locUrl = orderDetails.deliveryLocationUrl?.trim() || "";
    const fullReference =
      rawRef && locUrl
        ? `${rawRef} • Ubicación: ${locUrl}`
        : locUrl
        ? `Ubicación: ${locUrl}`
        : rawRef || null;

    const district = orderDetails.deliveryDistrict?.trim() || "";
    const rawAddress = orderDetails.deliveryAddress.trim();
    const formattedAddress =
      district && !rawAddress.toLowerCase().includes(district.toLowerCase())
        ? `${district} — ${rawAddress}`
        : rawAddress;

    // Procesar y guardar imágenes de referencia en Supabase Storage
    const processedItems = await Promise.all(
      items.map(
        async (
          item: {
            id: string;
            name: string;
            price: number;
            quantity: number;
            imageUrl?: string;
            referenceImage?: string;
            previewImage?: string;
          },
          index: number
        ) => {
          // Sube a Storage cada imagen en base64 (foto de referencia y vista previa IA)
          // por separado, para que una no reemplace a la otra.
          const uploaded = new Map<string, string>();
          const persistImage = async (value: string | undefined | null, folder: string) => {
            if (!value || !value.startsWith("data:") || !supabase) return value || null;
            const cached = uploaded.get(value);
            if (cached) return cached;
            try {
              const match = value.match(
                /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]*={0,2})$/
              );
              if (!match) return null;
              const mimeType = match[1] as AllowedMime;
              const buffer = Buffer.from(match[2], "base64");
              const ext = ALLOWED_TYPES[mimeType] || "jpg";
              const filePath = `${folder}/${randomUUID()}.${ext}`;

              const { error: uploadImageError } = await supabase.storage
                .from(BUCKET)
                .upload(filePath, buffer, { contentType: mimeType, upsert: false });
              if (uploadImageError) {
                console.error(`Error al subir imagen (${folder}):`, uploadImageError.message);
                return value; // se conserva la imagen original
              }

              const { data: signedData } = await supabase.storage
                .from(BUCKET)
                .createSignedUrl(filePath, 60 * 60 * 24 * 365); // 1 año
              const permanentUrl = signedData?.signedUrl || filePath;
              uploaded.set(value, permanentUrl);
              return permanentUrl;
            } catch (e) {
              console.error(`Error al guardar imagen (${folder}) en Supabase:`, e);
              return value;
            }
          };

          const previewImageUrl = await persistImage(item.previewImage, "previews");
          const referenceImageUrl = await persistImage(
            item.referenceImage ||
              (item.imageUrl?.startsWith("data:") && item.imageUrl !== item.previewImage
                ? item.imageUrl
                : null),
            "references"
          );
          // La miniatura del producto: vista previa IA, si no la foto de referencia
          const finalImageUrl =
            item.imageUrl?.startsWith("data:")
              ? (item.imageUrl === item.previewImage ? previewImageUrl : referenceImageUrl) ??
                undefined
              : item.imageUrl;

          return {
            id: item.id,
            name: String(item.name ?? "").slice(0, 500),
            price: quote.lines[index].unitPrice,
            quantity: quote.lines[index].quantity,
            imageUrl: finalImageUrl,
            referenceImage: referenceImageUrl || null,
            previewImage: previewImageUrl || null,
            ...(index === 0
              ? {
                  // Sin cupones activos: los montos salen del cálculo oficial
                  discountAmount: 0,
                  couponCode: null,
                  discountPercentage: 0,
                  deliveryCost: quote.deliveryCost,
                  itemsSubtotal: quote.subtotal,
                }
              : {}),
          };
        }
      )
    );

    // Si el cliente inició sesión, el pedido queda en su historial ("Mi cuenta")
    let userId: string | null = null;
    try {
      const sessionClient = await createSessionClient();
      const { data: authData } = await sessionClient.auth.getUser();
      userId = authData.user?.id ?? null;
    } catch {
      userId = null;
    }

    const orderRow = {
      total_amount: amount,
      currency: "PEN",
      buyer_name: orderDetails.buyerName.trim(),
      buyer_phone: orderDetails.buyerPhone?.trim() || null,
      recipient_name: orderDetails.recipientName.trim(),
      recipient_phone: orderDetails.recipientPhone?.trim() || null,
      delivery_address: formattedAddress,
      delivery_reference: fullReference,
      delivery_date: orderDetails.deliveryDate || null,
      delivery_time: orderDetails.deliveryTime || "10:00 AM",
      dedication: orderDetails.dedication?.trim() || null,
      dedication_from: orderDetails.dedicationFrom?.trim() || null,
      payment_method: paymentMethod || "yape_plin",
      payment_status: initialPaymentStatus,
      operation_number: operationNumber?.trim() || null,
      voucher_url: voucherPath,
      items: processedItems,
      status: "pendiente",
    };

    const db = supabase;
    const insertOrder = (row: Record<string, unknown>) =>
      db
        .from("orders")
        .insert([row])
        .select("id, order_number, public_token")
        .single();

    let { data, error } = await insertOrder(
      userId ? { ...orderRow, user_id: userId } : orderRow
    );

    // Si aún no se corrió la migración de user_id, no bloquear la venta
    if (error && userId && /user_id/.test(error.message)) {
      console.warn("orders.user_id no existe todavía; guardando pedido sin vincular a la cuenta");
      ({ data, error } = await insertOrder(orderRow));
    }

    if (error) {
      console.error("Error al registrar pedido:", error.message);

      if (uploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error(
            "No se pudo limpiar el comprobante:",
            cleanupError.message
          );
        }
      }

      return NextResponse.json(
        { success: false, error: "No se pudo registrar el pedido." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { success: false, error: "No se recibieron los datos del pedido." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      orderNumber: data.order_number,
      orderId: data.id,
      publicToken: data.public_token,
    });
  } catch (error) {
    console.error("Error inesperado en POST /api/orders:", error);

    if (supabase && uploadedPath) {
      const { error: cleanupError } = await supabase.storage
        .from(BUCKET)
        .remove([uploadedPath]);

      if (cleanupError) {
        console.error(
          "No se pudo limpiar el comprobante:",
          cleanupError.message
        );
      }
    }

    return NextResponse.json(
      { success: false, error: "Ocurrió un error al procesar el pedido." },
      { status: 500 }
    );
  }
}
