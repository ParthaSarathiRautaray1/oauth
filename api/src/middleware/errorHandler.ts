import type { ErrorRequestHandler, RequestHandler } from 'express';
import { HttpError } from '../errors';


export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, 'NOT_FOUND', `No route for ${req.method} ${req.path}`));
};


export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  // A response is already half-sent: we can't send JSON now, let Express close the connection.
  if (res.headersSent) {
    next(err);
    return;
  }

  // 1. Errors we threw on purpose
  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: { code: err.code, message: err.message, ...(err.fields && { fields: err.fields }) },
    });
    return;
  }

  // 2. express.json() could not parse the body, e.g. {"email": "a@b.c",}
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON' } });
    return;
  }

  console.error(err);
  res.status(500).json({ error: { code: 'INTERNAL', message: 'Something went wrong' } });
};
