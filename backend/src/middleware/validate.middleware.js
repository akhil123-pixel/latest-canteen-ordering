/**
 * validate(schema) middleware
 * - If Zod is available and `schema` is a Zod schema, it's used.
 * - If `schema.validate` exists (Joi-like) it's used.
 * - If `schema` is a function it will be awaited and may return { valid, value } or { errors }.
 * - If `schema` is a plain object, a minimal rule-based check is performed.
 *
 * On success: attaches `req.validated = parsedValue` (or raw body) and calls next().
 * On failure: responds 400 JSON: { success: false, message: 'Validation failed', details: { errors: [...] } }
 */

function _formatJoiErrors(err) {
  if (!err || !err.details) return [];
  return err.details.map(d => ({ path: Array.isArray(d.path) ? d.path.join('.') : d.path, message: d.message }));
}

module.exports.validate = function validate(schema) {
  return async function (req, res, next) {
    const payload = req.body;

    // no schema => pass-through
    if (!schema) {
      req.validated = payload;
      return next();
    }

    // 1) Zod schema (detect by presence of safeParse)
    try {
      if (schema && typeof schema.safeParse === 'function') {
        const result = schema.safeParse(payload);
        if (result.success) {
          req.validated = result.data;
          return next();
        }
        const errors = result.error.errors.map(e => ({ path: (e.path || []).join('.'), message: e.message }));
        return res.status(400).json({ success: false, message: 'Validation failed', details: { errors } });
      }
    } catch (err) {
      // fall through to other handlers
    }

    // 2) Joi-like (schema.validate)
    if (schema && typeof schema.validate === 'function') {
      const { error, value } = schema.validate(payload, { abortEarly: false });
      if (error) {
        const errors = _formatJoiErrors(error);
        return res.status(400).json({ success: false, message: 'Validation failed', details: { errors } });
      }
      req.validated = value;
      return next();
    }

    // 3) function validator
    if (typeof schema === 'function') {
      try {
        const result = await schema(payload);
        if (result == null || result === true) {
          req.validated = payload;
          return next();
        }
        if (result && result.valid) {
          req.validated = result.value !== undefined ? result.value : payload;
          return next();
        }
        if (result && Array.isArray(result.errors)) {
          return res.status(400).json({ success: false, message: 'Validation failed', details: { errors: result.errors } });
        }
        if (result === false) {
          return res.status(400).json({ success: false, message: 'Validation failed' });
        }
        // otherwise assume truthy => pass
        req.validated = payload;
        return next();
      } catch (err) {
        return res.status(400).json({ success: false, message: 'Validation failed', details: { error: err.message } });
      }
    }

    // 4) minimal plain-object rule set: { field: { required?:bool, type?: 'string'|'number'|'boolean', regex?: /.../ } }
    if (typeof schema === 'object') {
      const errors = [];
      for (const [key, rule] of Object.entries(schema)) {
        const val = payload[key];
        if (rule && rule.required && (val === undefined || val === null || val === '')) {
          errors.push({ path: key, message: `${key} is required` });
          continue;
        }
        if (val === undefined || val === null) continue; // skip further checks
        if (rule.type) {
          const t = typeof val;
          if (rule.type === 'number' && t !== 'number') errors.push({ path: key, message: `${key} must be a number` });
          if (rule.type === 'string' && t !== 'string') errors.push({ path: key, message: `${key} must be a string` });
          if (rule.type === 'boolean' && t !== 'boolean') errors.push({ path: key, message: `${key} must be a boolean` });
        }
        if (rule.regex && typeof val === 'string') {
          if (!rule.regex.test(val)) errors.push({ path: key, message: `${key} is invalid` });
        }
        if (typeof rule.validate === 'function') {
          try {
            const ok = rule.validate(val);
            if (ok === false) errors.push({ path: key, message: `${key} is invalid` });
          } catch (err) {
            errors.push({ path: key, message: `${key} validation error: ${err.message}` });
          }
        }
      }
      if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', details: { errors } });
      req.validated = payload;
      return next();
    }

    // fallback: accept
    req.validated = payload;
    return next();
  };
};
