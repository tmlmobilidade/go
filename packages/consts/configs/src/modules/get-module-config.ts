/* * */

import { type EnvironmentValue, getEnvironmentValue, type NormalizedEnvironment } from '@tmlmobilidade/go-consts-environment';

import { MODULE_CONFIGS } from './module-configs.js';
import { ModuleConfigGroup } from './types.js';

/**
 * Retrieves the value of a specific property from the module configuration for a given module and environment.
 * @param module The module ID.
 * @param property The property of the module configuration to retrieve (e.g., 'api_url', 'frontend_url', 'frontend_navegante_app_url').
 * @param environment The environment to get the property for. If not provided, it will use the ENVIRONMENT environment variable.
 * @returns The value of the specified property for the given module and environment.
 */
export function getModuleConfig<Prop extends keyof ModuleConfigGroup>(module: keyof typeof MODULE_CONFIGS, property: Prop, environment?: EnvironmentValue | NormalizedEnvironment): ModuleConfigGroup[Prop] {
	// Get the desired module object
	const moduleObject = MODULE_CONFIGS[module];
	if (!moduleObject) throw new Error(`[@core/lib] Module Config Object for "${module}" module not found. Available modules: ${Object.keys(MODULE_CONFIGS).join(', ')}`);
	// Extract the current module environment either from the parameter
	// or automatically from the set environment variable.
	const currentEnvironment = environment || getEnvironmentValue();
	// Get the config group for the current environment
	const configGroupForEnvironment = moduleObject[currentEnvironment] || moduleObject['stg'];
	// Get the property value from the config group
	const propertyValue = configGroupForEnvironment[property];
	if (propertyValue === undefined) throw new Error(`[@core/lib] Property "${property}" for module "${module}" in environment "${currentEnvironment}" not found. Available properties: ${Object.keys(configGroupForEnvironment).join(', ')}`);
	// Return the value
	return propertyValue;
}
