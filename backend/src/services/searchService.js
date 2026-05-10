const Item = require('../models/Item');
const Supplier = require('../models/Supplier');
const Customer = require('../models/Customer');
const PurchaseOrder = require('../models/PurchaseOrder');
const SalesOrder = require('../models/SalesOrder');

async function liveSearch(query) {
    const q = (query || '').trim();
    if (!q) return [];

    const regex = new RegExp(q, 'i');
    const [items, suppliers, customers, pos, sos] = await Promise.all([
        Item.find({ $or: [{ sku: regex }, { name: regex }] }).limit(5),
        Supplier.find({ $or: [{ code: regex }, { name: regex }] }).limit(5),
        Customer.find({ $or: [{ code: regex }, { name: regex }] }).limit(5),
        PurchaseOrder.find({ poNumber: regex }).limit(5),
        SalesOrder.find({ soNumber: regex }).limit(5),
    ]);

    return [
        ...items.map((d) => ({ module: 'item', id: d._id, label: `${d.sku} - ${d.name}` })),
        ...suppliers.map((d) => ({ module: 'supplier', id: d._id, label: `${d.code} - ${d.name}` })),
        ...customers.map((d) => ({ module: 'customer', id: d._id, label: `${d.code} - ${d.name}` })),
        ...pos.map((d) => ({ module: 'purchase_order', id: d._id, label: d.poNumber })),
        ...sos.map((d) => ({ module: 'sales_order', id: d._id, label: d.soNumber })),
    ];
}

module.exports = { liveSearch };
