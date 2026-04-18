/**
 * display.js — Terminal output formatting for Google Tasks
 *
 * Handles all rendering logic. Keeps display concerns separate
 * from data fetching and CLI argument parsing.
 */

'use strict';

const STATUS_ICON = {
  needsAction: '☐',
  completed: '✓',
};

/**
 * Format a due date string for display.
 *
 * @param {string|undefined} due - ISO 8601 date string
 * @returns {string} Human-readable date or empty string
 */
function formatDue(due) {
  if (!due) return '';
  const date = new Date(due);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(date);
  dueDay.setHours(0, 0, 0, 0);

  const diffDays = Math.round((dueDay - today) / (1000 * 60 * 60 * 24));

  const formatted = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  if (diffDays < 0) return `${formatted} [OVERDUE]`;
  if (diffDays === 0) return `${formatted} [Today]`;
  if (diffDays === 1) return `${formatted} [Tomorrow]`;
  return formatted;
}

/**
 * Render a single task to the terminal.
 *
 * @param {Object} task - Google Tasks API task object
 * @param {number} index - 1-based task index for display
 */
function renderTask(task, index) {
  const icon = STATUS_ICON[task.status] || '?';
  const completed = task.status === 'completed';
  const title = completed ? `\x1b[2m${task.title}\x1b[0m` : task.title;
  const due = formatDue(task.due);
  const dueStr = due ? `  \x1b[33m(${due})\x1b[0m` : '';
  const notes = task.notes ? `\n       \x1b[2m${task.notes}\x1b[0m` : '';

  console.log(`  ${icon} ${title}${dueStr}${notes}`);
}

/**
 * Render all task lists and their tasks to stdout.
 *
 * @param {Array} allTasks - Array of { list, tasks } from fetchAllTasks()
 */
function renderAllTasks(allTasks) {
  let totalTasks = 0;

  if (allTasks.length === 0) {
    console.log('\n  No task lists found.\n');
    return;
  }

  for (const { list, tasks } of allTasks) {
    // Skip empty lists
    if (tasks.length === 0) continue;

    console.log(`\n\x1b[1m\x1b[36m📋 ${list.title}\x1b[0m`);
    console.log(`  ${'─'.repeat(list.title.length + 3)}`);

    const pending = tasks.filter((t) => t.status !== 'completed');
    const done = tasks.filter((t) => t.status === 'completed');

    // Show pending tasks first
    if (pending.length > 0) {
      pending.forEach((task, i) => renderTask(task, i + 1));
    }

    // Show completed tasks dimmed at the bottom
    if (done.length > 0) {
      console.log(`\n  \x1b[2mCompleted (${done.length}):\x1b[0m`);
      done.forEach((task, i) => renderTask(task, i + 1));
    }

    totalTasks += tasks.length;
  }

  console.log(`\n\x1b[2m── ${totalTasks} task(s) across ${allTasks.filter((g) => g.tasks.length > 0).length} list(s) ──\x1b[0m\n`);
}

module.exports = { renderAllTasks, renderTask, formatDue };
