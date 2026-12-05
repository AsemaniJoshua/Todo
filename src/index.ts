import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import { sendResponse, todosRouter } from './todos';

export const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

app.get(['/', '/health'], (_req: Request, res: Response) => {
  sendResponse(res, 200, true, 'Todo API is running', { status: 'ok' });
});

app.use('/todos', todosRouter);

app.use((_req: Request, res: Response) => {
  sendResponse(res, 404, false, 'Route not found', null);
});

// Return consistent JSON envelope for malformed JSON or unexpected errors
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    sendResponse(res, 400, false, 'Invalid JSON body', null);
    return;
  }
  sendResponse(res, 500, false, 'Internal server error', null);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Todo API listening on http://localhost:${PORT}`);
  });
}
