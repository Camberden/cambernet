

---
title: Polybean Plumbple
location: Hillsborough, NC
time: 2026

---

## Overview

Briefly explain the purpose of this document. What problem does it address? Who is it for?

### Manual Routing (For Specific Pages)

If you only have a few pages or store HTML files outside a public folder, map each route manually with res.sendFile():
1. Add an `add.get` function at `server.js` for each main directory.
```
app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'about.html'));
});

```

  2. Here's an XML file that will supposedly remove the file path extensions and preserve the integrity of the routing
> XML that will supposedly remove the extentions and preserve the server's navigation structure; include as `Web.config` at public_html
```

<?xml version=”1.0" encoding=”utf-8" ?>
<configuration>
    <system.webServer>
        <rewrite>
            <rules>
                <rule name=”RewriteHTML”>
                    <match url=”(.*)” />
                    <conditions logicalGrouping=”MatchAll”>
                        <add input=”{REQUEST_FILENAME}” matchType=”IsFile” negate=”true” />
                        <add input=”{REQUEST_FILENAME}” matchType=”IsDirectory” negate=”true” />
                    </conditions>
                    <action type=”Rewrite” url=”{R:1}.html” />
                </rule>
            </rules>
        </rewrite>
    </system.webServer>
</configuration>

```