# AWS Amplify skill and deployment record
- Official upstream: https://github.com/aws/agent-toolkit-for-aws/tree/main/skills/core-skills/aws-amplify
- Actual fetched source Git commit: 554ab0a7d67c5f12181c09873c1cf19afa3b270a (2026-12-24).
- Project-local installation copied from official repository into `.agents/skills/aws-amplify/` on 2026-12-27. The actual skill was read, then `getting-started.md`, `core-app.md` and `deployment-deploy.md` were used for the Gen 3 static-site configuration and no-backend architecture.
- The public folder is the only site content to deploy. The app uses no paid external model API; explicit local text rules and a lexical category classifier. It has no operator credentials or private customer material.
- The official AWS CLI 2.44.8 was installed and runs locally. The Gen 3 app-list command returned exit 253 (AWS credentials not found). No account deployment, hosted URL or AWS usage/cost is claimed.
- Once the owner verifies the free plan and signs in securely, verify AWS CLI v2 and identity, check existing app name, then initialize and preview deployment using official Gen 3 CLI. No production deploy or paid resource until separately approved. The URL must be copied from actual CLI output.
