# Comprehensive MERN Stack & Next.js Interview Preparation Guide (200 Q&A)

This guide covers 200 high-frequency interview questions ranging from basic to advanced concepts in MongoDB, Express.js, React.js, Node.js, and Next.js, along with general full-stack and architecture topics.

---

## 🟢 Section 1: MongoDB (Database)


1. **What is MongoDB?** A NoSQL, document-oriented database that stores data in flexible, JSON-like formats (BSON).
2. **MongoDB vs SQL?** SQL is relational, table-based, with fixed schemas. MongoDB is non-relational, document-based, with dynamic schemas, making it highly scalable horizontally.
3. **What is a Document?** A record in a MongoDB collection, consisting of field-value pairs (similar to a row in SQL).
4. **What is a Collection?** A grouping of MongoDB documents (similar to a table in SQL).
5. **What is BSON?** Binary JSON. It's the binary encoding format MongoDB uses to store documents, supporting more data types than standard JSON (e.g., Date, Buffer).
6. **What is an Object ID?**
 A unique 12-byte identifier automatically generated for every document's `_id` field.
7. **What is Mongoose?** An Object Data Modeling (ODM) library for MongoDB and Node.js, providing schema validation, querying, and business logic hooks.
8. **Schema vs Model in Mongoose?** A Schema defines the structure of the document (types, validation). A Model is a compiled constructor based on the Schema, used to interact with the database.
9. **What are Mongoose middlewares (hooks)?** Functions that execute before or after specific operations like `save`, `validate`, or `remove`.
10. **How do you perform a JOIN in MongoDB?** Using the aggregation pipeline operator `$lookup`.
11. **What is the Aggregation Pipeline?** A framework for data aggregation, passing documents through a multi-stage pipeline that transforms them into aggregated results.
12. **Common aggregation operators?** `$match` (filter), `$group` (group by), `$project` (select fields), `$sort` (order), `$limit`.
13. **What is an Index in MongoDB?** Special data structures that store a small portion of the collection's data set in an easy-to-traverse form to optimize query performance.
14. **Why are Indexes important?** Without indexes, MongoDB must scan every document in a collection to find matches (collection scan), which is extremely slow for large datasets.
15. **What is a compound index?** An index on multiple fields, useful for queries that filter or sort on multiple keys.
16. **Explain Sharding.** The process of storing data records across multiple machines to support horizontal scaling.
17. **What is a Shard Key?** An indexed field used to distribute the collection's documents evenly across shards.
18. **Explain Replica Sets.** A group of mongod processes that maintain the same data set, providing redundancy and high availability.
19. **Primary vs Secondary nodes?** The primary receives all write operations. Secondaries replicate the primary's oplog and apply operations to their datasets to stay in sync.
20. **Does MongoDB support ACID transactions?** Yes, multi-document ACID transactions were introduced in MongoDB 4.0.
21. **How to implement transactions in Mongoose?** By starting a session (`mongoose.startSession()`), starting a transaction on it, executing queries passing the session object, and finally committing or aborting.
22. **`updateOne` vs `replaceOne`?** `updateOne` modifies specific fields in an existing document. `replaceOne` overwrites the entire document (except `_id`).
23. **How to handle schema migrations?** Using tools like `migrate-mongo` or writing custom Node.js scripts to update document structures in bulk.
24. **Explain GridFS.** A specification for storing and retrieving files that exceed the BSON-document size limit of 16MB.
25. **What is a capped collection?** Fixed-size collections that support high-throughput operations and overwrite the oldest documents when full.
26. **How does MongoDB handle concurrency?** Using document-level locking. Multiple clients can read/write different documents in a collection simultaneously without locking the whole database.
27. **What is query projection?** Selecting only the necessary fields to return in a query result using `1` (include) or `0` (exclude).
28. **Find documents where an array contains a value?** `{ tags: "javascript" }` will match if the `tags` array contains the exact string "javascript".
29. **What is `$unwind`?** An aggregation stage that deconstructs an array field into multiple documents, one for each element.
30. **Backup and restore in MongoDB?** Using `mongodump` to create binary backups and `mongorestore` to load them.

---

## 🔵 Section 2: Express.js (Backend Framework)

31. **What is Express.js?** A minimal and flexible Node.js web application framework providing robust features for web and mobile APIs.
32. **Core features?** Routing, Middleware support, Template engine integration, and easy API creation.
33. **Explain Middleware.** Functions that have access to the request (`req`), response (`res`), and the `next` middleware function in the application's request-response cycle.
34. **What is the `next()` function?** A callback that, when invoked, passes control to the next middleware function in the stack.
35. **Types of middleware?** Application-level, Router-level, Error-handling, Built-in, and Third-party middleware.
36. **How to handle errors?** Using an error-handling middleware with four arguments: `(err, req, res, next)`.
37. **Explain `app.use()`.** Mounts middleware functions at the specified path. If no path is specified, it runs for every incoming request.
38. **`app.use()` vs `app.get()`?** `app.use` handles all HTTP methods for a route. `app.get` handles only GET requests.
39. **How to parse JSON bodies?** Using the built-in middleware `app.use(express.json())`.
40. **What is CORS?** Cross-Origin Resource Sharing. A security feature that restricts cross-origin HTTP requests. Handled in Express using the `cors` package.
41. **What is Express Router?** A class to create modular, mountable route handlers (`express.Router()`).
42. **Serve static files?** Using `app.use(express.static('public'))`.
43. **What is Helmet.js?** A middleware that helps secure Express apps by setting various HTTP headers (e.g., hiding `X-Powered-By`).
44. **Handle file uploads?** Using third-party middleware like `multer` to handle `multipart/form-data`.
45. **Session management?** Using `express-session` to store session data on the server and send a session ID cookie to the client.
46. **`req.params` vs `req.query`?** `params` captures route parameters (`/users/:id`). `query` captures URL query strings (`/users?name=john`).
47. **How to redirect?** `res.redirect('/new-url')`.
48. **Template engines?** Engines like Pug or EJS allow you to generate HTML dynamically on the server.
49. **Secure an Express app?** Use Helmet, enable CORS appropriately, implement rate limiting, use environment variables, and sanitize inputs.
50. **Role of `body-parser`?** Used to parse incoming request bodies. Express 4.16+ has it built-in.
51. **Test routes?** Using testing libraries like Jest combined with `Supertest` to simulate HTTP requests.
52. **Route chaining?** `app.route('/login').get(...).post(...)` helps avoid duplicate route names and typos.
53. **Create custom middleware?** Write a function taking `(req, res, next)`, perform custom logic (like auth checks), and call `next()`.
54. **If you don't call `next()`?** The request will hang and eventually time out, as it never reaches the response sender.
55. **Handle 404s?** Add a catch-all middleware at the end of your route definitions: `app.use((req, res) => res.status(404).send('Not Found'))`.
56. **What is rate limiting?** Restricting the number of requests a user can make in a timeframe to prevent brute-force/DDoS attacks (using `express-rate-limit`).
57. **Validate incoming data?** Using libraries like Joi, Yup, or `express-validator` to ensure request bodies match expected schemas.
58. **`res.send()` vs `res.json()`?** `res.send` can send strings, buffers, or objects. `res.json` explicitly sets the content type to application/json.
59. **Set HTTP headers?** `res.set('Content-Type', 'text/html')` or `res.setHeader(...)`.
60. **MVC in Express?** Model (Mongoose schemas), View (React/Next frontend), Controller (Express route handler logic).

---

## 🟡 Section 3: React.js (Frontend Library)

61. **What is React?** A JavaScript library for building user interfaces, focusing on declarative, component-based UI.
62. **What is the Virtual DOM?** A lightweight JavaScript representation of the actual DOM. React uses it to compute diffs and minimize real DOM manipulations.
63. **VDOM vs Real DOM?** Real DOM updates are slow and trigger layout recalculations. VDOM updates are fast, in-memory calculations.
64. **What is JSX?** JavaScript XML. A syntax extension that allows writing HTML-like code inside JavaScript.
65. **What are Components?** Independent, reusable UI blocks. They can be class-based or function-based.
66. **Functional vs Class Components?** Functional components are simpler, use Hooks, and are the modern standard. Class components use ES6 classes, `this.state`, and lifecycle methods.
67. **What are Props?** Properties passed from parent to child components. They are read-only (immutable).
68. **What is State?** An object representing the parts of the app that can change based on user interaction. State is local to the component.
69. **State vs Props?** Props are passed in from outside. State is managed entirely within the component.
70. **What are Hooks?** Functions that let you "hook into" React state and lifecycle features from functional components.
71. **Explain `useState`.** A hook to declare state variables in functional components. Returns an array with the value and a setter function.
72. **Explain `useEffect`.** A hook to perform side effects (data fetching, subscriptions, DOM manipulation) in functional components.
73. **Dependency array in `useEffect`?** Controls when the effect runs. `[]` runs once (mount). `[x]` runs when `x` changes. No array runs on every render.
74. **Class lifecycle methods?** `componentDidMount`, `componentDidUpdate`, `componentWillUnmount`.
75. **How `useEffect` maps to lifecycle?** `useEffect(() => {}, [])` = `componentDidMount`. Returning a function maps to `componentWillUnmount`.
76. **What is `useContext`?** Hook to subscribe to React Context directly without wrapping components in `<Context.Consumer>`.
77. **Prop Drilling?** Passing props down multiple levels of nested components unnecessarily. Avoid it using Context or global state.
78. **What is Redux?** A predictable state container for JavaScript apps, widely used for complex global state management.
79. **Core Redux principles?** Single source of truth (Store), State is read-only (Actions), Changes are made with pure functions (Reducers).
80. **What is `useReducer`?** A built-in hook for complex state logic, similar to Redux but localized to a specific component.
81. **`useReducer` vs Redux?** `useReducer` manages local state. Redux manages global state for the entire app.
82. **What is `useMemo`?** Hook that memoizes a computed value, preventing expensive recalculations on every render.
83. **What is `useCallback`?** Hook that memoizes a function reference, preventing unnecessary re-renders of child components that receive the function as a prop.
84. **`useMemo` vs `useCallback`?** `useMemo` returns a memoized *value*. `useCallback` returns a memoized *function*.
85. **What is `React.memo`?** A higher-order component that memoizes a functional component, preventing re-renders if props haven't changed.
86. **What is `useRef`?** Hook to persist values across renders without causing a re-render. Often used to access DOM elements directly.
87. **`useRef` vs `useState`?** Updating state triggers a component re-render. Updating a ref `.current` value does not.
88. **What is an HOC?** Higher-Order Component. A function that takes a component and returns an upgraded component (e.g., `withAuth(MyComponent)`).
89. **What are Render Props?** A technique where a component receives a function returning a React element as a prop to share logic.
90. **What are Custom Hooks?** Reusable functions starting with "use" that encapsulate stateful logic (e.g., `useFetch`).
91. **What is React Router?** Standard library for routing in React, allowing navigation between views without page reloads.
92. **`BrowserRouter` vs `HashRouter`?** Browser uses the HTML5 pushState API (`/page`). Hash uses the URL hash (`/#/page`), useful for simple static hosting.
93. **Controlled vs Uncontrolled Forms?** Controlled inputs have their values managed by React state. Uncontrolled inputs use `useRef` to get values from the DOM.
94. **What is React Fiber?** React's internal reconciliation engine (React 16+), enabling non-blocking, interruptible rendering.
95. **What are Error Boundaries?** Components that catch JavaScript errors anywhere in their child component tree and display a fallback UI instead of crashing.
96. **Optimize performance?** Use `useMemo`/`useCallback`, lazy loading, virtualized lists for huge data sets, and avoid anonymous functions in props.
97. **What is Code Splitting?** Breaking a large JS bundle into smaller chunks using `React.lazy()` and `<Suspense>`, loading code only when needed.
98. **What are Portals?** A way to render children into a DOM node outside the parent component's DOM hierarchy (perfect for modals/tooltips).
99. **What is StrictMode?** A tool that highlights potential problems by intentionally double-invoking lifecycle methods in development mode.
100. **Child to parent data passing?** Pass a callback function from parent to child as a prop, and invoke it in the child with the required data.
101. **What is the Context API?** Built-in way to pass data deeply through the component tree without prop drilling.
102. **Role of Keys in lists?** Helps React efficiently identify which specific items have changed, been added, or removed in lists.
103. **Why avoid array index as key?** Reordering, adding, or deleting items can map the wrong state to elements, causing severe UI bugs.
104. **Zustand / Recoil?** Modern, lightweight global state management alternatives to Redux with significantly less boilerplate.
105. **Testing React?** Jest as the test runner; React Testing Library (RTL) for testing user interactions and component outputs.
106. **What is Hydration?** The process where React attaches event listeners to server-rendered HTML to make it interactive in the browser.
107. **Concurrent Mode?** Allows React to interrupt long-rendering tasks to handle high-priority events (like user typing) for better UX (React 18).
108. **React Server Components (RSC)?** Components that run exclusively on the server, sending zero JavaScript to the client.
109. **SSR vs CSR?** SSR generates HTML on the server. CSR sends an empty shell and JS bundle, rendering HTML purely in the browser.
110. **Handling CSS in React?** CSS Modules scope CSS locally. Styled Components uses template literals. Tailwind CSS uses utility classes.

---

## 🟠 Section 4: Node.js (Runtime)

111. **What is Node.js?** A JavaScript runtime built on Chrome's V8 engine, executing JS outside a browser environment.
112. **Single or Multi-threaded?** Node's main event loop is single-threaded, but it uses libuv's C++ worker pool for async I/O operations behind the scenes.
113. **What is the Event Loop?** The mechanism that handles non-blocking async operations by offloading tasks to the system kernel whenever possible.
114. **Phases of Event Loop?** Timers, I/O callbacks, Idle/prepare, Poll, Check, Close callbacks.
115. **What is the V8 Engine?** Google's open-source, high-performance JavaScript and WebAssembly engine, written in C++.
116. **What is libuv?** A multi-platform C library that provides asynchronous I/O based on event loops.
117. **Node vs Browser environment?** Node has no DOM or `window` object but has access to the filesystem, OS, and built-in modules like `http` and `fs`.
118. **What are Streams?** Collections of data that might not be available all at once and don't have to fit entirely in memory (ideal for large files).
119. **Types of Streams?** Readable, Writable, Duplex (both), Transform (modify data as it is read/written).
120. **What is a Buffer?** A temporary memory allocation representing fixed-length sequences of bytes, used for handling raw binary data.
121. **Explain `EventEmitter`.** A core class that facilitates event-driven programming (custom events using `.on()` and `.emit()`).
122. **`fs` module?** File System module. Methods have sync (`readFileSync`) and async (`readFile`) versions. Always prefer async.
123. **`setImmediate` vs `setTimeout(0)`?** `setImmediate` runs in the "Check" phase. `setTimeout(0)` runs in the "Timers" phase. Execution order depends on context.
124. **What is `process.nextTick()`?** Executes a callback immediately after the current operation completes, but *before* the event loop continues.
125. **`nextTick` vs `setImmediate`?** `nextTick` fires *before* the next event loop tick. `setImmediate` fires on the *next* iteration of the loop.
126. **Child Processes?** Used to execute other programs. `spawn` (handles streams), `exec` (buffers output), `fork` (for Node scripts, enables IPC).
127. **What are Worker Threads?** Enables parallel execution of JavaScript (true multi-threading) for CPU-intensive tasks without blocking the main event loop.
128. **Explain the Cluster Module.** Allows easy creation of child processes that share server ports, scaling across multiple CPU cores.
129. **Memory leaks in Node?** Often caused by global variables, unclosed database connections, or uncleared intervals. Debugged using heap snapshots.
130. **`package.json` vs `package-lock.json`?** `package.json` specifies broad version ranges. `package-lock.json` locks the exact installed versions of the dependency tree.
131. **Explain Semantic Versioning (SemVer).** Major.Minor.Patch (e.g., 1.4.2). `^` allows minor/patch updates. `~` allows only patch updates.
132. **How to debug Node?** Using `node --inspect` and Chrome DevTools, or VSCode's built-in Node debugger.
133. **What is REPL?** Read-Eval-Print-Loop. An interactive shell for executing JS code directly in the terminal.
134. **Global objects in Node?** Objects available in all modules without importing (e.g., `process`, `__dirname`, `__filename`, `setTimeout`).
135. **`module.exports` vs `exports`?** `exports` is merely a reference to `module.exports`. Reassigning `exports` entirely breaks the reference.
136. **CommonJS vs ESM?** CommonJS uses `require()` and `module.exports`. ESM uses `import` and `export` (standardized).
137. **How to scale a Node app?** Clustering, Microservices architecture, Load Balancers (like Nginx), and in-memory caching (Redis).
138. **What is PM2?** A production process manager for Node.js applications with a built-in load balancer, log management, and auto-restart capabilities.
139. **Graceful shutdown?** Listening to `SIGTERM`/`SIGINT`, stopping new requests, finishing current requests, and cleanly closing DB connections before exiting.
140. **What is the `crypto` module?** Provides cryptographic functionality like hashing (SHA-256), HMAC, cipher, and decipher capabilities.

---

## 🟣 Section 5: Next.js (React Framework)

141. **What is Next.js?** A React framework providing hybrid static & server rendering, file-based routing, smart bundling, and automatic optimizations.
142. **What is SSR?** Server-Side Rendering. HTML is generated on the server for *every single request*. Excellent for SEO and dynamic data.
143. **What is SSG?** Static Site Generation. HTML is generated exactly once at *build time*. Extremely fast, best for blogs or documentation.
144. **What is ISR?** Incremental Static Regeneration. Allows updating static pages in the background without having to rebuild the entire site.
145. **What is CSR in Next.js?** Client-Side Rendering. Fetching data and rendering UI entirely in the browser (using standard hooks or SWR/React Query).
146. **App Router vs Pages Router?** App Router is the modern architecture using React Server Components and nested layouts. Pages is the legacy filesystem router.
147. **File-based routing?** Folders/files automatically define the application's URL paths (e.g., `app/about/page.tsx` maps to the `/about` URL).
148. **Dynamic routes?** Folders with brackets like `[id]` capture dynamic variables from the URL.
149. **Catch-all routes?** `[...slug]` catches all subsequent path segments (e.g., `/shop/clothes/shirts`).
150. **Data fetching in App Router?** The native `fetch` API is extended. `fetch(url, { cache: 'no-store' })` acts like SSR; default `fetch(url)` acts like SSG.
151. **`getServerSideProps`?** Legacy Pages router function to fetch data on every request for SSR.
152. **`getStaticProps`?** Legacy Pages router function to fetch data at build time for SSG.
153. **What are API Routes?** Allows building backend REST endpoints directly within the Next.js application (`pages/api`).
154. **What are Route Handlers?** The App Router equivalent of API routes, defined in `route.ts` files exporting standard HTTP methods (`GET`, `POST`).
155. **Explain `next/image`.** A component that automatically optimizes images (resizing, WebP conversion, lazy loading) to drastically improve Core Web Vitals.
156. **Explain `next/link`.** Used for client-side navigation between Next.js pages, automatically pre-fetching linked pages in the background.
157. **Middleware in Next.js?** Edge-runtime code that executes *before* a request completes. Perfect for authentication routing, redirects, or A/B testing.
158. **NextAuth.js?** The standard, highly-secure authentication library for Next.js supporting OAuth providers, Credentials, and JWTs.
159. **What are Server Actions?** Asynchronous functions executed securely on the server, called directly from client components (e.g., for forms) without writing API routes.
160. **Caching in App Router?** Next.js caches fetch requests, route segments, and full pages aggressively by default to ensure maximum performance.
161. **How to revalidate data?** Time-based (`revalidate: 60`) or On-demand (`revalidatePath` or `revalidateTag`).
162. **What is the Edge Runtime?** A lightweight, V8-based runtime designed for extremely fast startup times globally.
163. **Edge vs Node Serverless?** Edge runs close to the user globally but lacks full Node APIs (like `fs`). Node runs in a specific region but has full API access.
164. **What is `loading.js`?** Special App Router file to show instant loading states (using React Suspense) while the route segment loads.
165. **What is `error.js`?** Special file to isolate React errors to specific route segments and provide fallback UIs without crashing the whole app.
166. **What is `layout.js`?** UI that is shared between multiple pages (e.g., Navbars, Footers) and preserves state across navigations.
167. **Layout vs Template?** Layouts do *not* re-render their state on navigation. Templates completely remount their children on navigation.
168. **Managing SEO Metadata?** Exporting a `metadata` object or a `generateMetadata` function in `page.js` or `layout.js`.
169. **What is shallow routing?** Changing the URL without running data fetching methods again (specific to Pages Router).
170. **Serving static assets?** Placed in the `public` folder and referenced directly from the base URL (`/logo.png`).
171. **Internationalization (i18n)?** Built-in routing support for multiple locales/languages (e.g., `/en`, `/fr`).
172. **Environment variables?** Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Others remain strictly securely on the server.
173. **What is the SWC Compiler?** Rust-based compiler in Next.js that replaces Babel/Terser, making builds and fast-refresh significantly faster.
174. **Suspense integration?** Next.js natively streams UI pieces to the client as soon as they are ready, wrapped in React `<Suspense>` boundaries.
175. **Intercepting Routes?** `(..)` allows loading a route within the current layout (like a photo modal over a feed) while keeping the URL highly shareable.
176. **Parallel Routes?** `@folder` allows rendering multiple pages simultaneously or conditionally within the exact same layout.
177. **Font optimization?** `next/font` automatically self-hosts Google fonts at build time, preventing Cumulative Layout Shift (CLS).
178. **`generateStaticParams`?** Used with dynamic routes in App Router to statically generate pages at build time (the replacement for `getStaticPaths`).
179. **What is Streaming?** Breaking the page's HTML into smaller chunks and progressively sending them to the client to improve Time To First Byte.
180. **Deployment?** Vercel is the native host, but Next.js apps can be exported as static HTML or run in a standard Node.js Docker container.

---

## ⚫ Section 6: Full Stack / General / System Design

181. **MERN Architecture Flow?** React (Client) -> Express/Node (Backend Server) -> MongoDB (Database). JSON is the universal data format across all layers.
182. **What is a RESTful API?** An architectural style utilizing standard HTTP methods (GET, POST, PUT, DELETE) on predictable, stateless URIs.
183. **PUT vs PATCH?** PUT replaces the entire resource. PATCH partially updates the resource.
184. **GraphQL vs REST?** REST has fixed endpoints returning fixed structures (causing over-fetching). GraphQL has one endpoint where clients query exactly what they need.
185. **What is a JWT?** JSON Web Token. A standard for securely transmitting information. Contains Header, Payload, and Signature. Enables stateless authentication.
186. **Where to store a JWT?** `HttpOnly` cookies are safest against XSS attacks. `localStorage` is vulnerable to XSS.
187. **What is XSS?** Cross-Site Scripting. Attackers inject malicious scripts into trusted websites. Prevented by escaping/sanitizing inputs (React does this automatically).
188. **What is CSRF?** Cross-Site Request Forgery. Tricking a user into executing unwanted actions on a web app. Prevented with Anti-CSRF tokens or `SameSite` cookies.
189. **What is OAuth?** An open standard for access delegation, allowing users to grant websites access to their info on other websites without sharing passwords.
190. **OAuth 2.0 Flow?** Client requests auth -> User approves -> Client receives Auth Code -> Exchanges Code for Access Token -> Accesses protected resources.
191. **WebSockets / Socket.io?** Provides full-duplex, persistent communication channels over a single TCP connection, ideal for real-time apps (chat, live updates).
192. **Polling vs WebSockets?** Polling makes repeated HTTP requests. WebSockets keep one single connection open, drastically reducing network overhead for real-time data.
193. **What is a Reverse Proxy?** A server (like Nginx) that sits in front of web servers and forwards client requests to them. Used for load balancing, caching, and SSL.
194. **What is a CDN?** Content Delivery Network. Geographically distributed servers that cache static assets (images, JS, CSS) closer to users to reduce latency.
195. **Microservices vs Monolith?** Monolith is a single, unified codebase. Microservices break the application into independent, loosely coupled services communicating via APIs.
196. **What is CI/CD?** Continuous Integration (automated testing on every commit) and Continuous Deployment (automated releasing to production servers).
197. **What is Docker?** A containerization tool that packages an application and its OS dependencies into a standardized unit, ensuring it runs exactly the same everywhere.
198. **What are CORS Preflight Requests?** An `OPTIONS` request sent automatically by the browser before a complex cross-origin request to verify if the server allows it.
199. **Pagination approach?** Offset-based (`skip` and `limit`) for small datasets. Cursor-based (using `_id` markers) for infinite scrolling or large datasets (much faster).
200. **Debugging Performance Issues?** Client: React Profiler, Lighthouse, reduce bundle size. Server: Use PM2, APM tools, check DB query indexes, implement caching (Redis).
