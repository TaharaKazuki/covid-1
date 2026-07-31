import { Elysia, t } from 'elysia'

/**
 * Shape of every error this app raises itself. `error` is a stable
 * machine-readable code; `message` is for humans and may change.
 *
 * Better Auth owns the bodies under /api/auth/* and keeps its own shape.
 */
export const ErrorResponse = t.Object({
  error: t.String(),
  message: t.Optional(t.String()),
})

/**
 * Single place that decides what an error looks like on the wire.
 *
 * `as: 'global'` is required: lifecycle hooks registered inside a plugin are
 * local by default and would never see the parent app's routes.
 */
export const errors = new Elysia({ name: 'errors' }).onError(
  { as: 'global' },
  ({ code, error, set }) => {
    if (code === 'VALIDATION') {
      set.status = 422
      return { error: 'ValidationError', message: error.message }
    }

    if (code === 'NOT_FOUND') {
      set.status = 404
      return { error: 'NotFound' }
    }

    if (code === 'PARSE') {
      set.status = 400
      return { error: 'BadRequest', message: 'リクエストボディを解析できませんでした' }
    }

    set.status = 500
    return {
      error: 'InternalServerError',
      message: error instanceof Error ? error.message : undefined,
    }
  },
)
