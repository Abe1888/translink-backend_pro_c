/**
 * Material Applicator Utility
 *
 * Applies material configurations to loaded 3D models.
 * Config is read at runtime from ConfigStore (live API) — never from a
 * stale compiled bundle — so CMS material edits reflect without a rebuild.
 */

import * as THREE from 'three';
import { ConfigStore } from '../../translinkconfig/ConfigStore';

/** Helper: returns the live materials config from ConfigStore */
function getMaterialsConfig(): Record<string, any> {
    const data = ConfigStore.get('material');
    return (data?.materials ?? {}) as Record<string, any>;
}

export function applyMaterials(model: THREE.Group): void {
    const materialsConfig = getMaterialsConfig();

    model.traverse((child: THREE.Object3D) => {
        if (!(child as THREE.Mesh).isMesh) return;

        const mesh = child as THREE.Mesh;
        const name = mesh.name;

        let materialConfig: any | null = null;

        // Apply material based on mesh name
        switch (name) {
            case 'Bolt_01':
            case 'Bolt_02':
            case 'Bolt_03':
            case 'Bolt_04':
                materialConfig = materialsConfig.bolt;
                break;
            case 'Fuel_Head':
                materialConfig = materialsConfig.fuelHead;
                break;
            case 'Fuel_Head_cover':
                materialConfig = materialsConfig.fuelHeadCover;
                break;
            case 'Text_Translink_pro':
            case 'Logo_Translink_pro':
                materialConfig = materialsConfig.brandLogo;
                break;
            case 'Harness':
                materialConfig = materialsConfig.harness;
                break;
            case 'Filter':
                materialConfig = materialsConfig.filter;
                break;
            case 'Filter_Wireframe':
                materialConfig = materialsConfig.filterWireframe;
                break;
            case 'Base':
                materialConfig = materialsConfig.base;
                break;
            case 'Prob':
                materialConfig = materialsConfig.probe;
                break;
            default:
                // Try mesh-specific config by name
                if (materialsConfig[name]) {
                    materialConfig = materialsConfig[name];
                }
        }

        if (!materialConfig) return;

        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat) return;

        if (materialConfig.color !== undefined) {
            mat.color.setHex(
                typeof materialConfig.color === 'string'
                    ? parseInt(materialConfig.color.replace('#', '0x'), 16)
                    : materialConfig.color
            );
        }
        if (materialConfig.metalness !== undefined) mat.metalness = materialConfig.metalness;
        if (materialConfig.roughness !== undefined) mat.roughness = materialConfig.roughness;
        if (materialConfig.transparent !== undefined) mat.transparent = materialConfig.transparent;
        if (materialConfig.opacity !== undefined) mat.opacity = materialConfig.opacity;
        if (materialConfig.wireframe !== undefined) mat.wireframe = materialConfig.wireframe;
        if (materialConfig.emissive !== undefined) {
            mat.emissive = new THREE.Color(
                typeof materialConfig.emissive === 'string'
                    ? parseInt(materialConfig.emissive.replace('#', '0x'), 16)
                    : materialConfig.emissive
            );
        }
        if (materialConfig.emissiveIntensity !== undefined) {
            mat.emissiveIntensity = materialConfig.emissiveIntensity;
        }
        mat.needsUpdate = true;
    });
}

export function applyThemeToMaterials(model: THREE.Group, theme: 'dark' | 'light'): void {
    const materialsConfig = getMaterialsConfig();
    const themeConfig = materialsConfig[`theme_${theme}`] as Record<string, any> | undefined;
    if (!themeConfig) return;

    model.traverse((child: THREE.Object3D) => {
        if (!(child as THREE.Mesh).isMesh) return;
        const mesh = child as THREE.Mesh;
        const override = themeConfig[mesh.name];
        if (!override) return;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat) return;
        if (override.color !== undefined) {
            mat.color.setHex(
                typeof override.color === 'string'
                    ? parseInt(override.color.replace('#', '0x'), 16)
                    : override.color
            );
        }
        if (override.emissive !== undefined) {
            mat.emissive = new THREE.Color(
                typeof override.emissive === 'string'
                    ? parseInt(override.emissive.replace('#', '0x'), 16)
                    : override.emissive
            );
        }
        if (override.emissiveIntensity !== undefined) mat.emissiveIntensity = override.emissiveIntensity;
        if (override.metalness !== undefined) mat.metalness = override.metalness;
        if (override.roughness !== undefined) mat.roughness = override.roughness;
        mat.needsUpdate = true;
    });
}
