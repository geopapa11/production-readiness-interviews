interface OrderItem {
    productId: string;
    quantity: number;
}

interface ProcessOrderResult {
    orderId: string;
    successful: string[];
    failed: Array<{productId: string; reason: string}>;
}

async function processOrder(
    orderId: string, 
    items: OrderItem[]
): Promise<ProcessOrderResult> {
    const successfulItems: string[] = [];
    const failedItems: Array<{productId: string; reason: string}> = [];
    
    for (const item of items) {
        // Check current inventory
        const product = await prisma.product.findUnique({
            where: { id: item.productId }
        });
        
        if (!product) {
            failedItems.push({
                productId: item.productId,
                reason: 'Product not found'
            });
            continue;
        }
        
        const currentStock = product.stock;
        
        // Check if enough stock available
        if (currentStock >= item.quantity) {
            // Reduce inventory
            const newStock = currentStock - item.quantity;
            
            await prisma.product.update({
                where: { id: item.productId },
                data: { stock: newStock }
            });
            
            successfulItems.push(item.productId);
        } else {
            failedItems.push({
                productId: item.productId,
                reason: `Insufficient stock. Available: ${currentStock}, Requested: ${item.quantity}`
            });
        }
    }
    
    // Create order record if any items succeeded
    if (successfulItems.length > 0) {
        await prisma.order.create({
            data: {
                id: orderId,
                items: successfulItems,
                status: failedItems.length > 0 ? 'PARTIAL' : 'CONFIRMED',
                createdAt: new Date()
            }
        });
    }
    
    return {
        orderId,
        successful: successfulItems,
        failed: failedItems
    };
}
