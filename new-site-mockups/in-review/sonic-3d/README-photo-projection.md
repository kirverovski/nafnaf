# Sonic photo-projection study
Adler preview only. The front and profile are the original Nafnafiki photographs.
The approved rear reference is AI-inferred, not photography of the original costume.
The web viewer uses a true depth-buffered mesh and photo colours. The cut of the
parts outside the reference images (especially footwear) is approximate.

Rebuild the mesh using Python with numpy, scipy, Pillow and scikit-image:
```
python build-photo-projection.py PATH_FRONT_WEBP PATH_PROFILE_WEBP PATH_REAR_WEBP PATH_CONCEPT_GLB
```
Output: `sonic-photo.glb` next to the script. The previous concept mesh supplies the
jumpsuit geometry; the mask is reconstructed separately from the visible silhouettes.
