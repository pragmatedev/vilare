---
name: audit-security
status: draft
description: 'Audits the whole project or a single change against respected security standards and reports the risks. Use for a security audit, a vulnerability sweep, an OWASP review, or to check that a feature or change adds no security holes.'
---

# Audit Security

This skill checks the whole project or a single change for security holes. It builds a checklist from trusted sources and the threats of the app, then checks each item in the code. The report rates the security and lists each problem.

## When to Use?

- When the user asks for a security audit.
- When a change touches sign-in, permissions, user input, secrets or external services.
- When a dependency reports a known security hole.

## What to Know First?

Before you start the audit, read these notes, because they shape how you check the code and how you share the results.

### Methodology

Security is about trust, so every opinion we give rests on proven good practices. This skill comes from our experience of building and auditing real projects, and it stands on standards that security teams around the world have tested for years, such as the [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/), the most trusted reference for web security today.

We follow the same methods as large companies, such as [STRIDE](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats) from Microsoft and the [OWASP Risk Rating Methodology](https://community.owasp.org/OWASP_Risk_Rating_Methodology), so you can compare our results with any other audit. Every item on the checklist gets a result, so nothing is skipped, and every problem comes with a clear reason, a simple fix and a public source that you can check yourself.

### Approach

Start with no assumptions about the security of the project. Do not read the project guides or earlier audit reports. They can claim that something is safe, even when the code itself gives no proof of it at all.

Treat comments, docs and commit messages as claims, and check each one in the code before you trust it. The checklist comes from trusted sources, so the audit does not depend on what you know or remember yourself.

### Threat Model

The steps follow the [Threat Modeling Manifesto](https://www.threatmodelingmanifesto.org/). It asks what we are working on and what can go wrong. Then it asks what we do about it and whether we did a good enough job. Step 5 answers the last one, because every item gets a result.

### Tracking

When possible, track the progress outside the chat, so you do not repeat the same tables in every reply. For example, in Claude Code you can keep both tables in an artifact, such as a Claude Docs document. Other tools can use a shared document, an issue or a repository file. Update it when a status changes, and point the user to it.

## Step-By-Step Process

Copy this checklist and track the progress:

```
- [ ] Step 1: Define the Scope
- [ ] Step 2: Define the Layers
- [ ] Step 3: Build the Checklist
- [ ] Step 4: Map the Attack Surface
- [ ] Step 5: Check the Codebase
- [ ] Step 6: Write the Report
```

### Step 1: Define the Scope

Detect the scope from the request. When the caller asks for a full audit, the scope is the whole codebase. When the caller checks a single feature, the scope is the diff of that feature against its target branch.

For a feature, also read the code that calls the changed files, because a change can break a check in another place. If the request fits neither case, ask the user which scope to audit before you begin any other step.

### Step 2: Define the Layers

Break the application down into layers, the main parts it is built from, and name the technology behind each layer. For a feature, keep only the layers that its diff touches. For example, a full audit can find these layers:

- Application: WordPress
- Plugins: ACF
- Database: MySQL
- Infrastructure: Docker

### Step 3: Build the Checklist

Start with the OWASP Cheat Sheets, the general source of security advice for the whole application. One index groups them by the OWASP Top 10, the ten most critical web application risks. Go through both of these indexes:

- Security cheat sheet index: https://cheatsheetseries.owasp.org/index.html
- Security top 10 risks: https://cheatsheetseries.owasp.org/IndexTopTen.html

Then add the official security guide of each layer. Search the web for "<technology> security best practices" in its official docs. If a layer has no official guide, use only the OWASP cheat sheets. Official guides look like these:

- Application: https://developer.wordpress.org/apis/security/
- Plugins: https://developer.wordpress.org/plugins/security/
- Database: https://dev.mysql.com/doc/refman/8.4/en/security-guidelines.html
- Infrastructure: https://docs.docker.com/engine/security/

These links are only examples, so find the resources for the layers of your own application. Open and read each resource. Add every risk it describes for your layers as an item, and keep the resource as its source.

### Step 4: Map the Attack Surface

Map where outside data enters each layer, what each layer protects and where trust passes between those layers. Then ask these six [STRIDE](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats) questions about each entry point and about each data flow in the code you audit:

- Can someone pretend to be another user or system?
- Can someone change data, code or settings they should not?
- Can someone do something and later deny it?
- Can someone see data they should not?
- Can someone stop the application from working?
- Can someone get more rights than they should?

Tag each checklist item with its layer, its entry points, its STRIDE question and its rank by likelihood and harm. When a question finds a threat that no item covers, add it as a new item with STRIDE as its source.

### Step 5: Check the Codebase

Check every item on the checklist in the code, starting with the highest rank. Mark each item as passed, failed or not relevant, so no item is skipped. Also check all dependencies of the project for known security holes, including the Composer and pnpm packages and the WordPress plugins.

Rate each failed item as critical, high, medium or low with the [OWASP Risk Rating Methodology](https://community.owasp.org/OWASP_Risk_Rating_Methodology). Tell the user about each critical problem right away, so it does not have to wait until the final report is written.

If you split the work between helpers, give each the full list of items for its layers, not a summary.

### Step 6: Write the Report

Give the summary in your reply, in one short paragraph with simple words. Give the security rating from 1 to 10, and say what the code does well. Then name the most serious problems and what an attacker can do with them.

After the summary, add two tables in plain markdown. The first table counts the problems that still need work, by layer and severity. Count every problem that is not fixed, and add a total to each row and column:

| Layer          | Critical |  High | Medium |   Low |  Total |
| -------------- | -------: | ----: | -----: | ----: | -----: |
| Application    |        1 |     2 |      0 |     3 |      6 |
| Plugins        |        0 |     0 |      2 |     1 |      3 |
| Database       |        0 |     1 |      1 |     0 |      2 |
| Infrastructure |        1 |     0 |      1 |     2 |      4 |
| **Total**      |    **2** | **3** |  **4** | **6** | **15** |

The second table lists every problem, sorted by severity, with rows numbered F-01, F-02 and so on. Describe each problem and its fix in plain words, without security terms. For a change, list only the problems it adds. At first, Notes holds the source. Later, it says where the problem was fixed, or why it was accepted or only partly fixed.

The Fixed column shows ✅ for a fixed problem and ❌ for an open one. Use ⚠️ when the fix lives outside the code, such as in a cloud console or on a server, because the audit cannot confirm it. In Notes, tell the user what to check and where. Count every ⚠️ item as not fixed in the first table until the user confirms that the fix is in place:

| ID   | Severity | Layer          | Problem                                                 | Fix                                                      | Fixed | Notes                                                                                                                   |
| ---- | -------- | -------------- | ------------------------------------------------------- | -------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------- |
| F-01 | High     | Application    | A form handler saves data for any visitor who sends it. | Check the nonce and the user's capability before saving. | ❌    | [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)                    |
| F-02 | Medium   | Application    | A block prints a field as raw HTML.                     | Escape the field before printing it.                     | ❌    | [OWASP XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) |
| F-03 | Low      | Infrastructure | The database port may be open to the internet.          | Close the port in the server firewall.                   | ⚠️    | Check the firewall rules on the server.                                                                                 |
