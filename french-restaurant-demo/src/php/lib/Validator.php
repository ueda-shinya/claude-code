<?php
declare(strict_types=1);

/**
 * Validator — Input validation and sanitization helper.
 * PSR-12 compliant. Chainable API.
 *
 * Usage:
 *   $v = new Validator($_POST);
 *   $v->required('name')->email('email')->minLength('message', 10);
 *   if ($v->fails()) { ... $v->errors() ... }
 */
class Validator
{
    /** @var array<string, mixed> */
    private array $data;

    /** @var array<string, string[]> */
    private array $errors = [];

    public function __construct(array $data = [])
    {
        $this->data = $data;
    }

    // -------------------------------------------------------------------------
    // Rules
    // -------------------------------------------------------------------------

    public function required(string $field, string $label = ''): self
    {
        $label = $label ?: $field;
        $value = $this->data[$field] ?? null;
        if ($value === null || trim((string)$value) === '') {
            $this->addError($field, "{$label}は必須です。");
        }
        return $this;
    }

    public function email(string $field, string $label = ''): self
    {
        $label = $label ?: $field;
        $value = trim((string)($this->data[$field] ?? ''));
        if ($value !== '' && !filter_var($value, FILTER_VALIDATE_EMAIL)) {
            $this->addError($field, "{$label}の形式が正しくありません。");
        }
        return $this;
    }

    public function minLength(string $field, int $length, string $label = ''): self
    {
        $label = $label ?: $field;
        $value = trim((string)($this->data[$field] ?? ''));
        if ($value !== '' && mb_strlen($value, 'UTF-8') < $length) {
            $this->addError($field, "{$label}は{$length}文字以上で入力してください。");
        }
        return $this;
    }

    public function maxLength(string $field, int $length, string $label = ''): self
    {
        $label = $label ?: $field;
        $value = trim((string)($this->data[$field] ?? ''));
        if (mb_strlen($value, 'UTF-8') > $length) {
            $this->addError($field, "{$label}は{$length}文字以内で入力してください。");
        }
        return $this;
    }

    // -------------------------------------------------------------------------
    // Results
    // -------------------------------------------------------------------------

    public function passes(): bool
    {
        return empty($this->errors);
    }

    public function fails(): bool
    {
        return !$this->passes();
    }

    /** @return array<string, string[]> */
    public function errors(): array
    {
        return $this->errors;
    }

    /** @return string[] */
    public function error(string $field): array
    {
        return $this->errors[$field] ?? [];
    }

    public function firstError(): string
    {
        foreach ($this->errors as $fieldErrors) {
            if (!empty($fieldErrors)) {
                return $fieldErrors[0];
            }
        }
        return '';
    }

    // -------------------------------------------------------------------------
    // Sanitization
    // -------------------------------------------------------------------------

    public function sanitize(string $value, string $type = 'string'): mixed
    {
        return match ($type) {
            'email' => filter_var(trim($value), FILTER_SANITIZE_EMAIL),
            'int'   => (int)filter_var($value, FILTER_SANITIZE_NUMBER_INT),
            'url'   => filter_var(trim($value), FILTER_SANITIZE_URL),
            default => htmlspecialchars(trim($value), ENT_QUOTES, 'UTF-8'),
        };
    }

    public function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
    }

    // -------------------------------------------------------------------------
    // Private
    // -------------------------------------------------------------------------

    private function addError(string $field, string $message): void
    {
        $this->errors[$field][] = $message;
    }
}
