module.exports = {
  apps: [{
    name: 'designforge-ai',
    script: 'node_modules/.bin/next',
    args: 'start -p 3001',
    cwd: '/home/work/.openclaw/workspace/designforge-ai-app',
    env: { NODE_ENV: 'production', PORT: 3001 }
  }]
}
