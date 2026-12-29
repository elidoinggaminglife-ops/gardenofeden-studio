<?php
/*
 * Read-only MCP server for Garden of Eden Web Studio.
 *
 * AI agents that speak the Model Context Protocol (MCP) connect to
 * https://gardenofeden-studio.com/mcp to list this website's pages and read
 * them as Markdown. It only reads the .md files next to this file: it has no
 * write actions, collects no personal data, and stores nothing.
 * It is described for agents in /.well-known/mcp/server-card.json.
 *
 * Transport: Streamable HTTP, stateless. Each POST carries one JSON-RPC message
 * and gets one JSON response (no sessions, no event streams).
 *
 * If you add a page to the site: add its .md file, then add it to $PAGES below
 * and to the "resources" and get_page "enum" lists in the server card.
 */

const SITE = 'https://gardenofeden-studio.com';
const SERVER_NAME = 'gardenofeden-studio';
const SERVER_TITLE = 'Garden of Eden Web Studio';
const SERVER_VERSION = '1.0.0';
const MAX_BODY_BYTES = 65536;

// MCP protocol versions this server speaks, newest first.
$PROTOCOL_VERSIONS = array('2025-11-25', '2025-06-18', '2025-03-26');

// The pages agents may read. Only these files can ever be opened.
$PAGES = array(
    'home'     => array('file' => 'index.md',    'url' => SITE . '/',         'title' => 'Home',           'description' => 'What the studio does, who it serves, featured work, and the five-step process.'),
    'services' => array('file' => 'services.md', 'url' => SITE . '/services', 'title' => 'Services',       'description' => 'Website design and build, online stores and booking, lead generation, student portfolios, and monthly upkeep.'),
    'work'     => array('file' => 'work.md',     'url' => SITE . '/work',     'title' => 'Work',           'description' => 'Three client websites and three concept projects, with what was built and why.'),
    'process'  => array('file' => 'process.md',  'url' => SITE . '/process',  'title' => 'Process',        'description' => 'Five steps from first chat to launch, usually in 3 to 6 weeks.'),
    'pricing'  => array('file' => 'pricing.md',  'url' => SITE . '/pricing',  'title' => 'Pricing',        'description' => 'The two website tiers and their deployment fees, monthly upkeep and what it covers, student portfolio prices, add-ons, and the pricing FAQ.'),
    'faq'      => array('file' => 'faq.md',      'url' => SITE . '/faq',      'title' => 'FAQ',            'description' => 'Answers to common questions: getting started, the process, pricing and payments, features, monthly upkeep, and student portfolios.'),
    'about'    => array('file' => 'about.md',    'url' => SITE . '/about',    'title' => 'About',          'description' => 'The studio story, the founder, values, and who the studio works with.'),
    'contact'  => array('file' => 'contact.md',  'url' => SITE . '/contact',  'title' => 'Contact',        'description' => 'How to request a free homepage mockup or site review, by form, email, or phone.'),
    'privacy'  => array('file' => 'privacy.md',  'url' => SITE . '/privacy',  'title' => 'Privacy policy', 'description' => 'What the contact form collects and how it is used.'),
);

$CONTACT = array(
    'business'     => 'Garden of Eden Web Studio',
    'website'      => SITE . '/',
    'email'        => 'ejtyler@gardenofeden-studios.com',
    'phone'        => '+1-803-846-5036',
    'location'     => 'Based in South Carolina, USA. Takes on clients anywhere.',
    'contact_page' => SITE . '/contact',
    'offer'        => 'Free homepage mockup or site review. Replies within two business days.',
    'profiles'     => array(
        'instagram' => 'https://www.instagram.com/notlijxh._/',
        'facebook'  => 'https://www.facebook.com/elijah.kornegay.7/',
        'linkedin'  => 'https://www.linkedin.com/in/elijah-tyler-994306356/',
    ),
);

// ---------------------------------------------------------------------------

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID');
header('Access-Control-Expose-Headers: Mcp-Session-Id');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function send_json($status, $data)
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function rpc_result($id, $result)
{
    send_json(200, array('jsonrpc' => '2.0', 'id' => $id, 'result' => $result));
}

function rpc_error($id, $code, $message, $status = 200)
{
    send_json($status, array('jsonrpc' => '2.0', 'id' => $id, 'error' => array('code' => $code, 'message' => $message)));
}

function text_result($text, $isError = false)
{
    return array('content' => array(array('type' => 'text', 'text' => $text)), 'isError' => $isError);
}

function read_page_file($page)
{
    $text = @file_get_contents(__DIR__ . '/' . $page['file']);
    return $text === false ? null : $text;
}

function tool_definitions($pages)
{
    $readOnly = array('readOnlyHint' => true, 'destructiveHint' => false, 'idempotentHint' => true, 'openWorldHint' => false);
    $noInput = array('type' => 'object', 'properties' => new stdClass(), 'additionalProperties' => false);
    return array(
        array(
            'name' => 'list_pages',
            'title' => 'List website pages',
            'description' => 'Lists the pages of the Garden of Eden Web Studio website, each with a one-line summary and the key to pass to get_page.',
            'inputSchema' => $noInput,
            'annotations' => $readOnly,
        ),
        array(
            'name' => 'get_page',
            'title' => 'Read a website page',
            'description' => 'Returns one page of the Garden of Eden Web Studio website as Markdown.',
            'inputSchema' => array(
                'type' => 'object',
                'properties' => array(
                    'page' => array('type' => 'string', 'enum' => array_keys($pages), 'description' => 'Which page to read.'),
                ),
                'required' => array('page'),
                'additionalProperties' => false,
            ),
            'annotations' => $readOnly,
        ),
        array(
            'name' => 'get_contact_info',
            'title' => 'Get contact details',
            'description' => "Returns the studio's email, phone number, contact page, and social profiles.",
            'inputSchema' => $noInput,
            'annotations' => $readOnly,
        ),
    );
}

function resource_list($pages)
{
    $list = array();
    foreach ($pages as $key => $page) {
        $list[] = array(
            'uri' => SITE . '/' . $page['file'],
            'name' => $key,
            'title' => $page['title'],
            'description' => $page['description'],
            'mimeType' => 'text/markdown',
        );
    }
    return $list;
}

// --- HTTP layer ------------------------------------------------------------

$method = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($method !== 'POST') {
    // This server does not offer a server-to-client event stream, so GET is not supported.
    header('Allow: POST, OPTIONS');
    send_json(405, array(
        'error' => 'This is an MCP server endpoint. Send JSON-RPC requests with POST.',
        'server_card' => SITE . '/.well-known/mcp/server-card.json',
    ));
}

$body = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
if ($body === false || strlen($body) > MAX_BODY_BYTES) {
    rpc_error(null, -32600, 'Request body is too large.', 413);
}

$msg = json_decode($body, true);
if (!is_array($msg)) {
    rpc_error(null, -32700, 'Parse error: the body is not valid JSON.', 400);
}
if (empty($msg) || array_keys($msg) === range(0, count($msg) - 1)) {
    rpc_error(null, -32600, 'Invalid request: send one JSON-RPC message per request (batches are not supported).', 400);
}

// Responses from the client and notifications need no reply.
if (!isset($msg['method']) || !array_key_exists('id', $msg)) {
    http_response_code(202);
    exit;
}

$id = $msg['id'];
$rpcMethod = (string) $msg['method'];
$params = (isset($msg['params']) && is_array($msg['params'])) ? $msg['params'] : array();

// --- MCP methods -----------------------------------------------------------

switch ($rpcMethod) {
    case 'initialize':
        $requested = isset($params['protocolVersion']) ? (string) $params['protocolVersion'] : '';
        $version = in_array($requested, $PROTOCOL_VERSIONS, true) ? $requested : $PROTOCOL_VERSIONS[0];
        rpc_result($id, array(
            'protocolVersion' => $version,
            'capabilities' => array(
                'tools' => array('listChanged' => false),
                'resources' => array('subscribe' => false, 'listChanged' => false),
            ),
            'serverInfo' => array(
                'name' => SERVER_NAME,
                'title' => SERVER_TITLE,
                'version' => SERVER_VERSION,
                'websiteUrl' => SITE . '/',
            ),
            'instructions' => 'Use list_pages to see what the website covers, then get_page to read a page as Markdown. get_contact_info returns the studio\'s email, phone, and contact page. Everything is read-only and public.',
        ));

    case 'ping':
        rpc_result($id, new stdClass());

    case 'tools/list':
        rpc_result($id, array('tools' => tool_definitions($PAGES)));

    case 'tools/call':
        $name = isset($params['name']) ? (string) $params['name'] : '';
        $args = (isset($params['arguments']) && is_array($params['arguments'])) ? $params['arguments'] : array();

        if ($name === 'list_pages') {
            $lines = array();
            foreach ($PAGES as $key => $page) {
                $lines[] = '- ' . $key . ': ' . $page['title'] . ' (' . $page['url'] . '). ' . $page['description'];
            }
            rpc_result($id, text_result("Pages on the Garden of Eden Web Studio website (pass the key to get_page):\n" . implode("\n", $lines)));
        }

        if ($name === 'get_page') {
            $key = isset($args['page']) ? (string) $args['page'] : '';
            if (!isset($PAGES[$key])) {
                rpc_result($id, text_result('Unknown page "' . $key . '". Use one of: ' . implode(', ', array_keys($PAGES)) . '.', true));
            }
            $text = read_page_file($PAGES[$key]);
            if ($text === null) {
                rpc_result($id, text_result('That page could not be read right now. Try ' . $PAGES[$key]['url'] . ' instead.', true));
            }
            rpc_result($id, text_result($text));
        }

        if ($name === 'get_contact_info') {
            rpc_result($id, text_result(json_encode($CONTACT, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)));
        }

        rpc_error($id, -32602, 'Unknown tool: ' . $name);

    case 'resources/list':
        rpc_result($id, array('resources' => resource_list($PAGES)));

    case 'resources/templates/list':
        rpc_result($id, array('resourceTemplates' => array()));

    case 'resources/read':
        $uri = isset($params['uri']) ? (string) $params['uri'] : '';
        foreach ($PAGES as $page) {
            if ($uri === SITE . '/' . $page['file'] || $uri === $page['url']) {
                $text = read_page_file($page);
                if ($text !== null) {
                    rpc_result($id, array('contents' => array(array(
                        'uri' => SITE . '/' . $page['file'],
                        'mimeType' => 'text/markdown',
                        'text' => $text,
                    ))));
                }
            }
        }
        rpc_error($id, -32002, 'Resource not found: ' . $uri);

    default:
        rpc_error($id, -32601, 'Method not found: ' . $rpcMethod);
}
