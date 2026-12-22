// The types of image imports (lib/hashed-assets.ts). Next writes them into next-env.d.ts, but that file is not in git and does not exist yet when
// CI runs the type check before the build, so the check failed there.
/// <reference types="next/image-types/global" />
