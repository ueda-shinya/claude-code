<?php
/**
 * Validator Unit Tests
 * Following TESTING_STRATEGY.md
 */

namespace CaffDemo\Tests\Unit;

use CaffDemo\Lib\Validator;
use PHPUnit\Framework\TestCase;

class ValidatorTest extends TestCase
{
    private $validator;

    protected function setUp(): void
    {
        $this->validator = new Validator();
    }

    /**
     * Test required field validation
     */
    public function testRequiredFieldValidation()
    {
        $validator = new Validator(['name' => '']);
        $validator->required('name', 'Name');

        $this->assertTrue($validator->fails());
        $this->assertArrayHasKey('name', $validator->errors());
    }

    /**
     * Test email validation
     */
    public function testEmailValidation()
    {
        // Valid email
        $validator = new Validator(['email' => 'test@example.com']);
        $validator->email('email', 'Email');
        $this->assertTrue($validator->passes());

        // Invalid email
        $validator = new Validator(['email' => 'invalid-email']);
        $validator->email('email', 'Email');
        $this->assertTrue($validator->fails());
    }

    /**
     * Test minimum length validation
     */
    public function testMinLengthValidation()
    {
        $validator = new Validator(['password' => 'short']);
        $validator->minLength('password', 10, 'Password');

        $this->assertTrue($validator->fails());
    }

    /**
     * Test maximum length validation
     */
    public function testMaxLengthValidation()
    {
        $validator = new Validator(['message' => str_repeat('a', 1000)]);
        $validator->maxLength('message', 500, 'Message');

        $this->assertTrue($validator->fails());
    }

    /**
     * Test sanitize function
     */
    public function testSanitizeString()
    {
        $input = '<script>alert("xss")</script>';
        $sanitized = Validator::sanitize($input, 'string');

        $this->assertStringNotContainsString('<script>', $sanitized);
        $this->assertStringNotContainsString('</script>', $sanitized);
    }

    /**
     * Test escape function
     */
    public function testEscapeHtml()
    {
        $input = '<p>Test & Co.</p>';
        $escaped = Validator::escape($input);

        $this->assertStringContainsString('&lt;', $escaped);
        $this->assertStringContainsString('&gt;', $escaped);
        $this->assertStringContainsString('&amp;', $escaped);
    }

    /**
     * Test chained validation
     */
    public function testChainedValidation()
    {
        $validator = new Validator([
            'email' => 'test@example.com',
            'name' => 'John Doe',
            'message' => 'This is a valid message'
        ]);

        $validator
            ->required('name', 'Name')
            ->required('email', 'Email')
            ->email('email', 'Email')
            ->minLength('message', 5, 'Message');

        $this->assertTrue($validator->passes());
    }

    /**
     * Test error retrieval
     */
    public function testErrorRetrieval()
    {
        $validator = new Validator(['email' => 'invalid']);
        $validator->email('email', 'Email');

        $this->assertNotNull($validator->error('email'));
        $this->assertNull($validator->error('name'));
        $this->assertNotNull($validator->firstError());
    }
}
