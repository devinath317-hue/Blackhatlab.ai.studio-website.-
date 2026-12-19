import { Router, Request, Response } from 'express';
import { realFirewall } from './waf';

export const wpRouter = Router();

// 1. Sensitive WordPress File Interceptors (Strict 403 Forbidden - OWASP Top 10 Information Disclosure)
wpRouter.all([
  '/wp-config.php',
  '/wp-config.php.bak',
  '/wp-config.php.old',
  '/wp-config.php.swp',
  '/wp-config.old',
  '/wp-config.txt',
  '/wp-config.save',
  '/wp-content/debug.log',
  '/debug.log'
], (req: Request, res: Response) => {
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || '127.0.0.1';
  const wpConfigRule = realFirewall.rules.find(r => r.id === 'WP-CONFIG-13') || realFirewall.rules[0];
  realFirewall.recordBlockedEvent(clientIp, req.method, req.originalUrl, wpConfigRule, `WP Sensitive File Probe: ${req.path}`);

  res.status(403);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>403 Forbidden | WordPress Security Shield</title>
  <style>
    body { background: #030712; color: #cbd5e1; font-family: monospace; padding: 2.5rem; text-align: center; }
    .card { max-width: 600px; margin: 3rem auto; background: #0f172a; border: 1px solid #ef4444; border-radius: 12px; padding: 2.5rem; box-shadow: 0 0 35px rgba(239, 68, 68, 0.15); }
    h1 { color: #f87171; font-size: 1.5rem; }
    p { font-size: 0.9rem; color: #94a3b8; }
    .badge { display: inline-block; background: #450a0a; color: #f87171; border: 1px solid #ef4444; padding: 3px 8px; border-radius: 4px; font-size: 0.75rem; margin-bottom: 1rem; }
    a { color: #00f3ff; text-decoration: none; font-weight: bold; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">WORDPRESS CONFIGURATION ACCESS DENIED // WP-CONFIG-13</div>
    <h1>HTTP 403 Forbidden</h1>
    <p>Direct HTTP access to WordPress configuration files (<strong>${req.path}</strong>) is strictly prohibited.</p>
    <div style="color: #38bdf8; background: #020617; padding: 0.75rem; border-radius: 6px; font-size: 0.8rem; margin: 1.5rem 0;">
      DATABASE CREDENTIAL EXPOSURE MITIGATED // WPSCAN PROBE INTERCEPTED
    </div>
    <a href="/">← Return to Public Dashboard</a>
  </div>
</body>
</html>`);
});

// 2. Directory Listing Disabled for /wp-content/uploads/
wpRouter.all(['/wp-content/uploads', '/wp-content/uploads/'], (_req: Request, res: Response) => {
  res.status(403);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html><html><head><title>403 Forbidden</title></head><body style="background:#030712;color:#f87171;font-family:monospace;text-align:center;padding:3rem;"><h1>HTTP 403 Forbidden</h1><p>Directory browsing for WordPress uploads is disabled (CWE-548 Hardened).</p></body></html>`);
});

// 3. WordPress Admin Portal Redirect
wpRouter.get(['/wp-admin', '/wp-admin/'], (_req: Request, res: Response) => {
  res.redirect(302, '/wp-login.php?redirect_to=%2Fwp-admin%2F');
});

// 4. WordPress Login Screen (/wp-login.php)
wpRouter.get('/wp-login.php', (req: Request, res: Response) => {
  const loggedOut = req.query.loggedout === 'true';
  const hasError = req.query.error === 'invalid_credentials';

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <title>Log In ‹ BLACKHAT.IO WordPress 6.7.1 — WordPress</title>
  <meta name="robots" content="max-image-preview:large, noindex, noarchive" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body { background: #0b0f19; color: #cbd5e1; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif; height: 100vh; margin: 0; display: flex; align-items: center; justify-content: center; }
    .login-container { width: 340px; margin: auto; padding: 24px; background: #0f172a; border: 1px solid rgba(0, 243, 255, 0.25); border-radius: 12px; box-shadow: 0 0 35px rgba(0, 243, 255, 0.08); font-size: 13px; }
    .logo { text-align: center; margin-bottom: 20px; font-family: monospace; }
    .logo h1 { margin: 0; font-size: 20px; color: #00f3ff; letter-spacing: 2px; }
    .logo span { font-size: 11px; color: #64748b; }
    .notice { padding: 12px; border-left: 4px solid #ef4444; background: #450a0a/40; color: #fca5a5; margin-bottom: 16px; border-radius: 4px; font-size: 12px; }
    .success { padding: 12px; border-left: 4px solid #10b981; background: #064e3b/40; color: #6ee7b7; margin-bottom: 16px; border-radius: 4px; font-size: 12px; }
    .form-group { margin-bottom: 16px; }
    label { display: block; margin-bottom: 6px; color: #94a3b8; font-weight: 500; font-size: 12px; }
    input[type="text"], input[type="password"] { width: 100%; box-sizing: border-box; background: #020617; border: 1px solid #334155; border-radius: 6px; padding: 8px 12px; color: #fff; font-size: 14px; outline: none; }
    input[type="text"]:focus, input[type="password"]:focus { border-color: #00f3ff; box-shadow: 0 0 8px rgba(0, 243, 255, 0.3); }
    .btn-submit { width: 100%; background: #00f3ff; color: #020617; font-weight: bold; border: none; border-radius: 6px; padding: 10px; cursor: pointer; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; transition: background 0.2s; }
    .btn-submit:hover { background: #38bdf8; }
    .nav-links { margin-top: 20px; text-align: center; font-size: 12px; }
    .nav-links a { color: #38bdf8; text-decoration: none; }
    .nav-links a:hover { text-decoration: underline; }
    .waf-tag { text-align: center; margin-top: 15px; font-family: monospace; font-size: 10px; color: #10b981; }
  </style>
</head>
<body class="login">
  <div class="login-container">
    <div class="logo">
      <h1>BLACKHAT.IO</h1>
      <span>WORDPRESS 6.7.1 HONEYPOT &amp; CTF LOGIN</span>
    </div>

    ${hasError ? `<div class="notice"><strong>Error:</strong> The username or password you entered is incorrect. Rate-limiting active.</div>` : ''}
    ${loggedOut ? `<div class="success">You are now logged out.</div>` : ''}

    <form name="loginform" id="loginform" action="/wp-login.php" method="post">
      <div class="form-group">
        <label for="user_login">Username or Email Address</label>
        <input type="text" name="log" id="user_login" autocomplete="username" autocapitalize="off" required />
      </div>
      <div class="form-group">
        <label for="user_pass">Password</label>
        <input type="password" name="pwd" id="user_pass" autocomplete="current-password" required />
      </div>
      <div class="form-group" style="display:flex; justify-content:space-between; align-items:center;">
        <label style="margin:0; display:flex; align-items:center; gap:6px;">
          <input name="rememberme" type="checkbox" id="rememberme" value="forever" /> Remember Me
        </label>
      </div>
      <button type="submit" name="wp-submit" id="wp-submit" class="btn-submit">Log In</button>
    </form>

    <div class="nav-links">
      <a href="/wp-login.php?action=lostpassword">Lost your password?</a> | 
      <a href="/">← Go to BLACKHAT.IO Dashboard</a>
    </div>

    <div class="waf-tag">
      🛡️ SHIELDED BY CLOUDFLARE WAF &amp; WPSCAN DEFENSE ENGINE
    </div>
  </div>
</body>
</html>`);
});

wpRouter.post('/wp-login.php', (req: Request, res: Response) => {
  const { log, pwd } = req.body || {};
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || '127.0.0.1';

  // Check for CTF win or authentic login test
  if (log === 'ciso_admin' && (pwd === 'BH{wordpress_wpscan_master_2026}' || pwd === 'Blackhat2026!')) {
    return res.redirect('/admin?auth=wordpress_success&flag=BH{wordpress_wpscan_master_2026}');
  }

  // Record failed login attempt in WAF
  const rateLimitRule = realFirewall.rules.find(r => r.id === 'IPTABLES-06') || realFirewall.rules[0];
  realFirewall.recordBlockedEvent(clientIp, 'POST', '/wp-login.php', rateLimitRule, `Failed WP Login: ${String(log).slice(0, 20)}`);

  res.redirect('/wp-login.php?error=invalid_credentials');
});

// 5. WordPress XML-RPC API (/xmlrpc.php)
wpRouter.get('/xmlrpc.php', (_req: Request, res: Response) => {
  res.type('text/plain').send('XML-RPC server accepts POST requests only.');
});

wpRouter.post('/xmlrpc.php', (req: Request, res: Response) => {
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || '127.0.0.1';
  const bodyText = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || '');

  // Detect XML-RPC Multicall Brute-force Amplification Attack
  if (bodyText.includes('system.multicall') || bodyText.includes('pingback.ping')) {
    const xmlrpcRule = realFirewall.rules.find(r => r.id === 'WP-XMLRPC-12') || realFirewall.rules[0];
    realFirewall.recordBlockedEvent(clientIp, 'POST', '/xmlrpc.php', xmlrpcRule, 'XML-RPC Multicall / Pingback Attack');
    
    res.status(403);
    res.type('text/xml');
    return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<methodResponse>
  <fault>
    <value>
      <struct>
        <member>
          <name>faultCode</name>
          <value><int>403</int></value>
        </member>
        <member>
          <name>faultString</name>
          <value><string>Access Denied: XML-RPC multicall brute-force amplification is blocked by WAF policy WP-XMLRPC-12.</string></value>
        </member>
      </struct>
    </value>
  </fault>
</methodResponse>`);
  }

  // Default benign XML-RPC response (system.listMethods)
  res.type('text/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<methodResponse>
  <params>
    <param>
      <value>
        <array>
          <data>
            <value><string>system.listMethods</string></value>
            <value><string>system.methodHelp</string></value>
            <value><string>system.methodSignature</string></value>
            <value><string>demo.sayHello</string></value>
            <value><string>wp.getUsersBlogs</string></value>
          </data>
        </array>
      </value>
    </param>
  </params>
</methodResponse>`);
});

// 6. WordPress REST API Discovery (/wp-json/)
wpRouter.get('/wp-json', (_req: Request, res: Response) => {
  res.setHeader('Link', '<https://blackhat.io/wp-json/>; rel="https://api.w.org/"');
  res.json({
    name: 'BLACKHAT.IO WordPress Cyber Range',
    description: 'Offensive Security & SOC Laboratory',
    url: 'https://blackhat.io',
    home: 'https://blackhat.io',
    gmt_offset: 0,
    timezone_string: 'UTC',
    namespaces: ['wp/v2', 'oembed/1.0'],
    authentication: {},
    routes: {
      '/': { namespace: '', methods: ['GET'], endpoints: [{ methods: ['GET'], args: {} }] },
      '/wp/v2': { namespace: 'wp/v2', methods: ['GET'], endpoints: [{ methods: ['GET'], args: {} }] },
      '/wp/v2/posts': { namespace: 'wp/v2', methods: ['GET', 'POST'], endpoints: [{ methods: ['GET'], args: {} }] },
      '/wp/v2/users': { namespace: 'wp/v2', methods: ['GET'], endpoints: [{ methods: ['GET'], args: {} }] },
      '/wp/v2/users/(?P<id>[\\d]+)': { namespace: 'wp/v2', methods: ['GET'], endpoints: [{ methods: ['GET'], args: {} }] }
    }
  });
});

wpRouter.get('/wp-json/wp/v2', (_req: Request, res: Response) => {
  res.setHeader('Link', '<https://blackhat.io/wp-json/>; rel="https://api.w.org/"');
  res.json({
    namespace: 'wp/v2',
    routes: {
      '/wp/v2/users': { methods: ['GET'] },
      '/wp/v2/posts': { methods: ['GET'] }
    }
  });
});

// 7. WordPress User Enumeration Endpoint (/wp-json/wp/v2/users) - Scanned by `wpscan --enumerate u`
wpRouter.get('/wp-json/wp/v2/users', (_req: Request, res: Response) => {
  res.setHeader('X-WP-Total', '2');
  res.setHeader('X-WP-TotalPages', '1');
  res.setHeader('Link', '<https://blackhat.io/wp-json/>; rel="https://api.w.org/"');

  res.json([
    {
      id: 1,
      name: 'ciso_admin',
      url: 'https://blackhat.io',
      description: 'Chief Information Security Officer & Root Operator',
      link: 'https://blackhat.io/author/ciso_admin/',
      slug: 'ciso_admin',
      avatar_urls: { '96': 'https://blackhat.io/assets/avatar-ciso.png' }
    },
    {
      id: 2,
      name: 'operator_soc',
      url: 'https://blackhat.io',
      description: 'SOC Tier 3 Threat Intelligence Analyst',
      link: 'https://blackhat.io/author/operator_soc/',
      slug: 'operator_soc',
      avatar_urls: { '96': 'https://blackhat.io/assets/avatar-soc.png' }
    }
  ]);
});

wpRouter.get('/wp-json/wp/v2/users/1', (_req: Request, res: Response) => {
  res.json({
    id: 1,
    name: 'ciso_admin',
    slug: 'ciso_admin',
    description: 'Chief Information Security Officer & Root Operator',
    link: 'https://blackhat.io/author/ciso_admin/'
  });
});

// 8. WordPress Posts Endpoint (/wp-json/wp/v2/posts)
wpRouter.get('/wp-json/wp/v2/posts', (_req: Request, res: Response) => {
  res.setHeader('X-WP-Total', '1');
  res.setHeader('X-WP-TotalPages', '1');
  res.json([
    {
      id: 1,
      date: '2026-10-24T12:00:00',
      status: 'publish',
      type: 'post',
      link: 'https://blackhat.io/2026/10/24/hardened-cyber-defense/',
      title: { rendered: 'State of Cyber Defense: 2026 Telemetry & Hardening' },
      content: { rendered: '<p>Welcome to BLACKHAT.IO WordPress range. All security directives and WAF policies are armed.</p>' },
      author: 1
    }
  ]);
});

// 9. WordPress Version Disclosure & License Files (Used by WPScan for version identification)
wpRouter.get('/readme.html', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>WordPress 6.7.1 Readme</title>
</head>
<body style="font-family:sans-serif;max-width:800px;margin:2rem auto;padding:1rem;color:#333;">
  <h1>WordPress 6.7.1</h1>
  <p>Semantic Personal Publishing Platform.</p>
  <h2>System Requirements</h2>
  <p>PHP version 7.4 or greater, MySQL version 8.0 or greater.</p>
  <p>Status: Hardened with Blackhat Cloudflare Edge WAF.</p>
</body>
</html>`);
});

wpRouter.get('/license.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(`WordPress - Web publishing software
Copyright 2011-2026 by the WordPress team

This program is free software; you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation; either version 2 of the License.`);
});

// 10. WordPress Cron Endpoint
wpRouter.get('/wp-cron.php', (_req: Request, res: Response) => {
  res.status(200).send('');
});

// 11. Theme Stylesheet for Twenty Twenty-Four (/wp-content/themes/twentytwentyfour/style.css)
wpRouter.get('/wp-content/themes/twentytwentyfour/style.css', (_req: Request, res: Response) => {
  res.type('text/css').send(`/*
Theme Name: Twenty Twenty-Four
Theme URI: https://wordpress.org/themes/twentytwentyfour/
Author: the WordPress team
Author URI: https://wordpress.org
Description: Twenty Twenty-Four is designed to be flexible, versatile and applicable to any website.
Requires at least: 6.4
Tested up to: 6.7.1
Requires PHP: 7.0
Version: 1.2
License: GNU General Public License v2 or later
Tags: one-column, custom-colors, custom-menu, custom-logo, editor-style, featured-images, full-site-editing, block-patterns, rtl-language-support, sticky-post, threaded-comments, translation-ready, wide-blocks, block-styles, style-variations
*/

body {
  background-color: #0b0f19;
  color: #e2e8f0;
}
`);
});

// 12. Plugin Readme Files (For WPScan Plugin Enumeration)
wpRouter.get('/wp-content/plugins/wordfence/readme.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(`=== Wordfence Security - Firewall & Malware Scan ===
Contributors: mmaunder, wordfence
Tags: security, firewall, malware, scanner, audit
Requires at least: 4.7
Tested up to: 6.7.1
Stable tag: 7.11.7
License: GPLv2 or later

Wordfence Security is the premier cybersecurity defense plugin for WordPress.`);
});

wpRouter.get('/wp-content/plugins/akismet/readme.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(`=== Akismet Anti-spam: Spam Protection ===
Contributors: matt, automattic
Tags: spam, comments, security
Requires at least: 5.8
Tested up to: 6.7.1
Stable tag: 5.3.3
License: GPLv2 or later

Akismet checks your comments and contact form submissions against our global database of spam.`);
});

// 13. Embed Script
wpRouter.get('/wp-includes/js/wp-embed.min.js', (_req: Request, res: Response) => {
  res.type('application/javascript').send(`/*! This file is auto-generated */
!function(d,l){"use strict";var e=!1,o=!1;if(l.querySelector)if(d.addEventListener)e=!0;if(d.wp=d.wp||{},d.wp.receiveEmbedMessage);else if(d.wp.receiveEmbedMessage=function(e){var t=e.data;if(t)if(t.secret||t.message||t.value)if(!/[^a-zA-Z0-9]/.test(t.secret)){for(var s,r,n,a=l.querySelectorAll('iframe[data-secret="'+t.secret+'"]'),i=l.querySelectorAll('blockquote[data-secret="'+t.secret+'"]'),o=new RegExp("^https?:$","i"),c=0;c<i.length;c++)i[c].style.display="none";for(c=0;c<a.length;c++)if(s=a[c],e.source===s.contentWindow){if(s.removeAttribute("style"),"height"===t.message){if(1e3<(r=parseInt(t.value,10)))r=1e3;else if(~~r<200)r=200;s.height=r}if("link"===t.message)if(r=d.createElement("a"),n=d.createElement("a"),r.href=s.getAttribute("src"),n.href=t.value,o.test(n.protocol))if(n.host===r.host)if(l.activeElement===s)d.top.location.href=t.value}}},e)d.addEventListener("message",d.wp.receiveEmbedMessage,!1)}(window,document);`);
});

// 14. Windows Live Writer Manifest
wpRouter.get('/wp-includes/wlwmanifest.xml', (_req: Request, res: Response) => {
  res.type('application/xml').send(`<?xml version="1.0" encoding="utf-8" ?>
<manifest xmlns="http://schemas.microsoft.com/wlw/manifest/weblog">
  <weblog>
    <serviceName>WordPress</serviceName>
    <imageUrl>https://blackhat.io/favicon.ico</imageUrl>
    <watermarkImageUrl>https://blackhat.io/favicon.ico</watermarkImageUrl>
    <homepageLinkText>View your site</homepageLinkText>
    <adminLinkText>Dashboard</adminLinkText>
    <adminUrl>https://blackhat.io/wp-admin/</adminUrl>
    <postEditingUrl>https://blackhat.io/wp-admin/post.php</postEditingUrl>
  </weblog>
</manifest>`);
});
