interface CRMCustomer {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    company: {
        name: string;
    };
    jobTitle: string;
    address: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    tags: Array<{name: string}>;
    lifetimeValue: string;
    createdAt: string;
    lastContactDate: string;
}

async function syncCustomerFromCRM(crmCustomerId: string): Promise<{
    crmId: string;
    email: string;
    synced: boolean;
}> {
    // Fetch from CRM API
    const response = await axios.get<CRMCustomer>(
        `https://api.crm-system.com/customers/${crmCustomerId}`,
        {
            headers: {
                'Authorization': `Bearer ${process.env.CRM_API_KEY}`
            }
        }
    );
    
    const crmData = response.data;
    
    // Transform CRM format to our format
    const customerData = {
        email: crmData.email.toLowerCase().trim(),
        firstName: crmData.firstName,
        lastName: crmData.lastName,
        phone: crmData.phone.replace(/-/g, '').replace(/ /g, ''),
        company: crmData.company.name,
        jobTitle: crmData.jobTitle,
        address: {
            street: crmData.address.street,
            city: crmData.address.city,
            state: crmData.address.state,
            zip: crmData.address.zipCode,
            country: crmData.address.country
        },
        tags: crmData.tags.map(tag => tag.name),
        lifetimeValue: parseFloat(crmData.lifetimeValue),
        createdAt: new Date(crmData.createdAt),
        lastContact: new Date(crmData.lastContactDate),
        crmId: crmCustomerId
    };
    
    // Upsert to our database
    await prisma.customer.upsert({
        where: { crmId: crmCustomerId },
        update: customerData,
        create: customerData
    });
    
    return {
        crmId: crmCustomerId,
        email: customerData.email,
        synced: true
    };
}
