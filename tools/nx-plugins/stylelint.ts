import type { CreateNodes, TargetConfiguration } from '@nx/devkit';
import { dirname } from 'node:path';

export interface StylelintPluginOptions {
  targetName?: string;
}

const STYLE_GLOB = '**/*.{css,scss}';

/**
 * Infers a cached `stylelint` target for every project in the workspace.
 * Projects without stylesheets pass via `--allow-empty-input`.
 */
export const createNodes: CreateNodes<StylelintPluginOptions> = [
  '**/project.json',
  (projectFiles, options) => {
    const targetName = options?.targetName ?? 'stylelint';

    return projectFiles.map((file) => {
      const projectRoot = dirname(file);
      const target: TargetConfiguration = {
        command: `stylelint "${STYLE_GLOB}" --allow-empty-input`,
        options: { cwd: projectRoot },
        cache: true,
        inputs: [
          `{projectRoot}/${STYLE_GLOB}`,
          '{workspaceRoot}/stylelint.config.mjs',
          { externalDependencies: ['stylelint'] },
        ],
        outputs: [],
        metadata: {
          technologies: ['stylelint'],
          description: 'Lint stylesheets with Stylelint',
        },
      };

      return [
        file,
        { projects: { [projectRoot]: { targets: { [targetName]: target } } } },
      ] as const;
    });
  },
];
