PS C:\wamp64\www\debate-diaries> npm run build

> debate-diaries@1.0.0 build
> next build

   ▲ Next.js 15.5.6
   - Environments: .env.local

   Creating an optimized production build ...
 ✓ Compiled successfully in 16.3s
   Linting and checking validity of types  ..Failed to compile.

  Each member of the union type '{ <ResultDoc = Document<unknown, {}, IMessage, {}, {}> & IMessage & Required<{ _id: ObjectId; }> & { __v: number; }>(filter: ObjectId | Query<...> | FilterQuery<...>, projection: ProjectionType<...>, options: QueryOptions<...> & ... 1 more ... & Abortable): Query<...>; <ResultDoc = Document<...> & ... 2 more ... & {...' has signatures, but none of those signatures are compatible with each other.

  135 |
  136 |   // Simulated analysis results
> 137 |   const recentMessages = await Message.find({ groupId }).limit(10).sort({ timestamp: -1 });
      |                                        ^
  138 |
  139 |   // For this example, return mock analysis
  140 |   return {
Next.js build worker exited with code: 1 and signal: null