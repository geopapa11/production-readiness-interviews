interface OrderWithDetails {
    id: string;
    userId: string;
    createdAt: Date;
    total: number;
    items: OrderItemDetailed[];
}

interface OrderItemDetailed {
    productId: string;
    quantity: number;
    priceAtPurchase: number;
    productName: string;
    productDescription: string;
    currentPrice: number;
    imageUrl: string;
}

async function getUserOrderHistory(userId: string): Promise<OrderWithDetails[]> {
    // Fetch all user orders
    const orders = await prisma.order.findMany({
        where: { userId },
        include: { items: true }
    });

    // Enrich with product details
    const enrichedOrders = [];
    
    for (const order of orders) {
        const itemsDetailed: OrderItemDetailed[] = [];
        
        for (const item of order.items) {
            // Fetch product for each item
            const product = await prisma.product.findUnique({
                where: { id: item.productId }
            });
            
            if (product) {
                itemsDetailed.push({
                    productId: item.productId,
                    quantity: item.quantity,
                    priceAtPurchase: item.priceAtPurchase,
                    productName: product.name,
                    productDescription: product.description,
                    currentPrice: product.price,
                    imageUrl: product.imageUrl
                });
            }
        }
        
        enrichedOrders.push({
            ...order,
            items: itemsDetailed
        });
    }
    
    // Sort by date descending
    enrichedOrders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return enrichedOrders;
}
