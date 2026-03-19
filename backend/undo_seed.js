require('./src/config/db')().then(async () => {
    const res = await require('./src/models/Order.model').deleteMany({ tokenNumber: { $in: [1001, 2002, 2003] } });
    console.log('Undid orders: ', res.deletedCount);
    process.exit(0);
});
