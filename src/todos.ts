import { randomUUID } from 'node:crypto';
import { Router, Request, Response } from 'express';

export interface Todo {
  id: string;
  title: string;
  done: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export function sendResponse<T>(
  res: Response,
  status: number,
  success: boolean,
  message: string,
  data: T,
): void {
  const body: ApiResponse<T> = { success, message, data };
  res.status(status).json(body);
}

const todos: Todo[] = [];

export const todosRouter = Router();

// GET /todos - return all to-dos
todosRouter.get('/', (_req: Request, res: Response) => {
  sendResponse(res, 200, true, 'Todos retrieved successfully', todos);
});

// POST /todos - create a new to-do (starts as not done)
todosRouter.post('/', (req: Request, res: Response) => {
  const title = req.body?.title;

  if (typeof title !== 'string' || title.trim().length === 0) {
    sendResponse(res, 400, false, 'title must be a non-empty string', null);
    return;
  }

  const todo: Todo = {
    id: randomUUID(),
    title: title.trim(),
    done: false,
  };

  todos.push(todo);
  sendResponse(res, 201, true, 'Todo created successfully', todo);
});

// PATCH /todos/:id - mark a to-do done or not done
todosRouter.patch('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const done = req.body?.done;

  if (typeof done !== 'boolean') {
    sendResponse(res, 400, false, 'done must be a boolean', null);
    return;
  }

  const todo = todos.find((item) => item.id === id);
  if (!todo) {
    sendResponse(res, 404, false, 'Todo not found', null);
    return;
  }

  todo.done = done;
  sendResponse(res, 200, true, 'Todo updated successfully', todo);
});

// DELETE /todos/:id - delete a to-do
todosRouter.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = todos.findIndex((item) => item.id === id);

  if (index === -1) {
    sendResponse(res, 404, false, 'Todo not found', null);
    return;
  }

  const [deleted] = todos.splice(index, 1);
  sendResponse(res, 200, true, 'Todo deleted successfully', deleted);
});
