/**
 * tasks.js — Google Tasks API client
 *
 * Responsible for all communication with the Google Tasks API.
 * Keeps API logic separate from display and CLI concerns.
 */

'use strict';

const { google } = require('googleapis');

/**
 * Fetch all task lists for the authenticated user.
 *
 * @param {OAuth2Client} auth - Authorized Google OAuth2 client
 * @returns {Promise<Array>} Array of task list objects
 */
async function fetchTaskLists(auth) {
  const tasksApi = google.tasks({ version: 'v1', auth });

  const res = await tasksApi.tasklists.list({ maxResults: 100 });
  return res.data.items || [];
}

/**
 * Fetch all tasks from a specific task list.
 *
 * @param {OAuth2Client} auth - Authorized Google OAuth2 client
 * @param {string} taskListId - The ID of the task list
 * @returns {Promise<Array>} Array of task objects
 */
async function fetchTasks(auth, taskListId) {
  const tasksApi = google.tasks({ version: 'v1', auth });

  const res = await tasksApi.tasks.list({
    tasklist: taskListId,
    maxResults: 100,
    showCompleted: true,
    showHidden: false,
  });

  return res.data.items || [];
}

/**
 * Fetch all tasks from all task lists.
 *
 * @param {OAuth2Client} auth - Authorized Google OAuth2 client
 * @returns {Promise<Array>} Array of { list, tasks } objects
 */
async function fetchAllTasks(auth) {
  const lists = await fetchTaskLists(auth);

  const results = await Promise.all(
    lists.map(async (list) => {
      const tasks = await fetchTasks(auth, list.id);
      return { list, tasks };
    })
  );

  return results;
}

module.exports = { fetchTaskLists, fetchTasks, fetchAllTasks };
