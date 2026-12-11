# Location Management Front-end
Location Management Front End

## SonarQube Cloud Badges

[![Quality gate](https://sonarcloud.io/api/project_badges/quality_gate?project=avolta-ag_lm-fe_fe&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)

[![Lines of Code](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=ncloc&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=coverage&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=security_rating&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=vulnerabilities&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=reliability_rating&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=bugs&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=sqale_rating&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=code_smells&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Technical Debt](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=sqale_index&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)
[![Duplicated Lines (%)](https://sonarcloud.io/api/project_badges/measure?project=avolta-ag_lm-fe_fe&metric=duplicated_lines_density&token=b8618d1b51a5cb096acf6d4961afb4d8dab12e3e)](https://sonarcloud.io/summary/new_code?id=avolta-ag_lm-fe_fe)

## Commit Messages Local Checks

> [!IMPORTANT]
> Mandatory step for all developers working on this project.

This project enforces a custom commit message validation to ensure all commit messages adhere to a consistent and predefined format. The validation is implemented via Git’s commit-msg hook, which checks each message against a specific pattern before allowing the commit to proceed.

This safeguard promotes clarity and uniformity in commit history, helping to prevent improperly formatted commits from being pushed to the remote repository—thus reducing the need for corrections later.

### Guide to set up commit-msg hook locally - **[MANDATORY]**

- **[MANDATORY]** [Git Hooks Setup Guide](docs/config/git-hooks-setup-guide.md)

## Azure Pipelines: UAT deployment

1. Run `LocationManagement-FE-CI-Uat` on the branch or commit you want to deploy. The [build pipeline](azure-pipelines/azure-build-pipeline.yml) uses the `GH NPM Read` service connection to install private `@avolta-ag` packages. No `GH_PACKAGES_TOKEN` pipeline variable is needed.
2. If Azure DevOps reports that the connection is missing or not authorized, ask a service connection administrator to authorize `LocationManagement-FE-CI-Uat` under **GH NPM Read > Pipeline permissions** in the `CorpApps_Dufry_Webfront` project. Other CI definitions using the same YAML also need permission when run.
3. Once that build publishes `locationmanagement-frontend-artifact-uat`, run `LocationManagement-FE-CD-Uat`. The [release pipeline](azure-pipelines/azure-frontend-release.yml) downloads the latest successful UAT build artifact; it does not install npm packages.

## Static Code Analysis

Static code analysis is performed using SonarCloud to ensure code quality and maintainability.
SonarCloud provides detailed insights into various code metrics, including code coverage, bugs,
vulnerabilities, code smells, and technical debt. The analysis results are integrated into the
development workflow to help identify and address issues early in the development process. This
ensures that the codebase remains clean, secure, and efficient.

### SonarCloud Workflow Configuration

This project uses a reusable workflow from the
repository [avolta-ag/CA-shared-resources](https://github.com/avolta-ag/CA-shared-resources) for SonarCloud
analysis. If there are any issues with the SonarCloud analysis, please mention it for investigation.

The SonarCloud configuration is defined in the ```.github/workflows/sonar-analysis.yml``` file.
Any changes to the following parameters must be updated in this file:

> [!NOTE]
> Update the node version used in the project

- Node version (```node_version```) 
- NPM command to run tests with coverage (```npm_test_cmd```
- SonarCloud project id (```id_sonarcloud_project```)

For more details, refer to the ```.github/workflows/sonar-analysis.yml``` file.

> [!TIP]
> Details on the re-usable workflow and troubleshoot analysis can be found in this
> wiki: [Re‐usable Workflows](https://github.com/avolta-ag/CA-shared-resources/wiki/Re%E2%80%90usable-Workflows)
