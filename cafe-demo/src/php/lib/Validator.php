<?php
/**
 * Input Validator Class
 * Follows CODE_STANDARDS_PHP.md security practices
 */

namespace CaffDemo\Lib;

class Validator
{
    private $errors = [];
    private $data = [];

    /**
     * Constructor
     * @param array $data Input data to validate
     */
    public function __construct(array $data = [])
    {
        $this->data = $data;
    }

    /**
     * Validate email format
     * @param string $field Field name
     * @param string $label Display label
     * @return self
     */
    public function email(string $field, string $label = ''): self
    {
        $label = $label ?: $field;
        $value = $this->data[$field] ?? '';

        if (empty($value)) {
            $this->errors[$field] = "{$label} is required";
            return $this;
        }

        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
            $this->errors[$field] = "{$label} must be a valid email address";
        }

        return $this;
    }

    /**
     * Validate required field
     * @param string $field Field name
     * @param string $label Display label
     * @return self
     */
    public function required(string $field, string $label = ''): self
    {
        $label = $label ?: $field;
        $value = $this->data[$field] ?? '';

        if (empty(trim($value))) {
            $this->errors[$field] = "{$label} is required";
        }

        return $this;
    }

    /**
     * Validate minimum length
     * @param string $field Field name
     * @param int $length Minimum length
     * @param string $label Display label
     * @return self
     */
    public function minLength(string $field, int $length, string $label = ''): self
    {
        $label = $label ?: $field;
        $value = $this->data[$field] ?? '';

        if (!empty($value) && strlen($value) < $length) {
            $this->errors[$field] = "{$label} must be at least {$length} characters";
        }

        return $this;
    }

    /**
     * Validate maximum length
     * @param string $field Field name
     * @param int $length Maximum length
     * @param string $label Display label
     * @return self
     */
    public function maxLength(string $field, int $length, string $label = ''): self
    {
        $label = $label ?: $field;
        $value = $this->data[$field] ?? '';

        if (!empty($value) && strlen($value) > $length) {
            $this->errors[$field] = "{$label} must not exceed {$length} characters";
        }

        return $this;
    }

    /**
     * Check if validation passed
     * @return bool True if no errors
     */
    public function passes(): bool
    {
        return empty($this->errors);
    }

    /**
     * Check if validation failed
     * @return bool True if has errors
     */
    public function fails(): bool
    {
        return !$this->passes();
    }

    /**
     * Get all validation errors
     * @return array Errors array
     */
    public function errors(): array
    {
        return $this->errors;
    }

    /**
     * Get error for specific field
     * @param string $field Field name
     * @return string|null Error message or null
     */
    public function error(string $field): ?string
    {
        return $this->errors[$field] ?? null;
    }

    /**
     * Get first error message
     * @return string|null First error or null
     */
    public function firstError(): ?string
    {
        return reset($this->errors) ?: null;
    }

    /**
     * Sanitize input value
     * @param string $value Value to sanitize
     * @param string $type Type of sanitization (string, email, int, url)
     * @return mixed Sanitized value
     */
    public static function sanitize(string $value, string $type = 'string')
    {
        switch ($type) {
            case 'email':
                return filter_var($value, FILTER_SANITIZE_EMAIL);
            case 'int':
                return filter_var($value, FILTER_SANITIZE_NUMBER_INT);
            case 'url':
                return filter_var($value, FILTER_SANITIZE_URL);
            case 'string':
            default:
                return htmlspecialchars(trim($value), ENT_QUOTES, 'UTF-8');
        }
    }

    /**
     * Escape HTML special characters
     * @param string $value Value to escape
     * @return string Escaped value
     */
    public static function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
    }
}
