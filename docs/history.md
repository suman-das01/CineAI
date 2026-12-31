# Search history

Run `npm run test:history` using Node 24. The mapper tests run without login, MongoDB or provider keys.

The signed-in client reads GET /history relative to the API base. The server uses MongoDB when connected and an in-memory list otherwise. MongoDB results are sorted newest first and limited to 20 records.

The UI counts returned movie IDs. Empty and missing arrays display zero. For records without an ID, the timestamp and row position distinguish entries within a response. That fallback can change when rows move.

To verify manually, use a test account and compare each displayed count against the corresponding response array. DELETE /history/clear removes the signed-in account's history, so use disposable records for that check.
