async function withSqlTransaction(sql, connection, callback) {
    const pool = await sql.connect(connection);
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        const result = await callback(transaction);
        await transaction.commit();
        return result;
    } catch (error) {
        try {
            await transaction.rollback();
        } catch (rollbackError) {
            console.error('SQL transaction rollback failed:', rollbackError);
        }
        throw error;
    }
}

module.exports = withSqlTransaction;
