require('./src/config/db')().then(async () => {
  const result = await require('./src/models/Order.model').updateMany(
    { adminCategory: { $exists: false } },
    { $set: { adminCategory: 'Snacks' } }
  );
  console.log('Fixed:', result.modifiedCount);
  process.exit(0);
});
