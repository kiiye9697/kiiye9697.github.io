# Anfield 3DGS

The standalone `/anfield/` viewer is linked from the homepage, portfolio and project page.
Source: Igniz, Anfield New Main Stand (2017), 3D Warehouse.
The mesh is a third-party source asset; material correction, calibrated captures, Gaussian training and viewer integration are this project’s work.
224 synthetic training views + 16 held-out views, 1024 × 576, fixed daylight; 24,000 base steps + 6,000 refinement steps, up to 900,000 Gaussians.
The viewer uses a compressed KSplat with degree-2 spherical harmonics. Images and video use the existing public OSS media origin; the compressed model is served on the same origin as the viewer to avoid cross-origin fetch requirements. Credentials are never bundled.
The point intro uses 40,000 sampled centers from the final trained model. Gallery thumbnails and camera matrices are real training views.
Fine seats and unobserved exterior surfaces remain approximate. This is a 2017 stadium reconstruction, not the latest extension or a relightable mesh.

## Rebuild

Source scripts are under Graphic2026-PhysicStimulation/RenderFormerStudy/paper_training:
refine_anfield_materials.py → capture_anfield_3dgs.py → train_anfield_3dgs.py → clean_anfield_splats.py → capture_anfield_tour.py → refine_anfield_splats.py → clean_anfield_site.py → evaluate_anfield_site.py → export_anfield_3dgs_video.py → compress_anfield.mjs → prepare_anfield_viewer.py → package_anfield_site.py.
Run package_anfield_site.py --stage-only, publish with scripts/publish-anfield-media.mjs, then package without --stage-only. Build with npm run build.
