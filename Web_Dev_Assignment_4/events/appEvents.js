const EventEmitter = require('events');

// Central event bus for application-wide event-driven logging/notifications
const appEvents = new EventEmitter();

appEvents.on('user:registered', ({ id, username, email }) => {
  console.log(`[event] User registered -> ${username} (${email}) [${id}]`);
});

appEvents.on('user:loggedIn', ({ username, role }) => {
  console.log(`[event] User logged in -> ${username} (role: ${role})`);
});

appEvents.on('note:created', ({ title, owner }) => {
  console.log(`[event] Note created -> "${title}" by ${owner}`);
});

appEvents.on('note:updated', ({ id, owner }) => {
  console.log(`[event] Note updated -> ${id} by ${owner}`);
});

appEvents.on('note:deleted', ({ id, owner }) => {
  console.log(`[event] Note deleted -> ${id} by ${owner}`);
});

appEvents.on('chat:message', ({ room, sender, message }) => {
  console.log(`[${room}] ${sender}: ${message}`);
});

module.exports = appEvents;
