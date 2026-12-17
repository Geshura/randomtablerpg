<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$configFile = __DIR__ . '/config.local.php';
if (!is_file($configFile)) {
    respond(500, ['error' => 'Database configuration is missing.']);
}
$config = require $configFile;

try {
    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=utf8mb4',
        $config['host'] ?? 'localhost',
        $config['database'] ?? ''
    );
    $pdo = new PDO($dsn, $config['username'] ?? '', $config['password'] ?? '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $slug = $_GET['game'] ?? '';
    if (!in_array($slug, ['warhammer', 'cthulhu'], true)) {
        respond(404, ['error' => 'Unknown game.']);
    }

    $gameQuery = $pdo->prepare('SELECT name, edition FROM games WHERE slug = ?');
    $gameQuery->execute([$slug]);
    $game = $gameQuery->fetch();
    if (!$game) {
        respond(404, ['error' => 'Unknown game.']);
    }

    $tablesQuery = $pdo->prepare(
        'SELECT id, title, description, type, min_roll, max_roll FROM rpg_tables WHERE game_slug = ? ORDER BY position'
    );
    $tablesQuery->execute([$slug]);
    $tables = [];
    foreach ($tablesQuery->fetchAll() as $row) {
        $table = [
            'id' => $row['id'],
            'title' => $row['title'],
            'description' => $row['description'],
            'type' => $row['type'],
            'entries' => [],
        ];
        if ($row['min_roll'] !== null) {
            $table['minRoll'] = (int) $row['min_roll'];
        }
        if ($row['max_roll'] !== null) {
            $table['maxRoll'] = (int) $row['max_roll'];
        }

        $columnsQuery = $pdo->prepare('SELECT label FROM table_columns WHERE table_id = ? ORDER BY position');
        $columnsQuery->execute([$row['id']]);
        $table['columns'] = array_column($columnsQuery->fetchAll(), 'label');

        $entriesQuery = $pdo->prepare(
            'SELECT entry_id, roll, entry_rank, category, name, description FROM entries WHERE table_id = ? ORDER BY position'
        );
        $entriesQuery->execute([$row['id']]);
        foreach ($entriesQuery->fetchAll() as $entry) {
            $cellsQuery = $pdo->prepare('SELECT value FROM entry_cells WHERE entry_id = ? ORDER BY position');
            $cellsQuery->execute([$entry['entry_id']]);
            $table['entries'][] = [
                'roll' => $entry['roll'],
                'rank' => $entry['entry_rank'],
                'class' => $entry['category'],
                'name' => $entry['name'],
                'description' => $entry['description'],
                'cells' => array_column($cellsQuery->fetchAll(), 'value'),
            ];
        }

        $notesQuery = $pdo->prepare('SELECT note FROM table_notes WHERE table_id = ? ORDER BY position');
        $notesQuery->execute([$row['id']]);
        $table['notes'] = array_column($notesQuery->fetchAll(), 'note');
        $tables[] = $table;
    }
    respond(200, ['game' => $game['name'], 'edition' => $game['edition'], 'tables' => $tables]);
} catch (Throwable $error) {
    error_log('randomtablerpg API error: ' . $error->getMessage());
    respond(500, ['error' => 'Could not load tables from the database.']);
}
