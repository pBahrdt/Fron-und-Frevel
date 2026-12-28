python3 -c "
import cv2,numpy as np,sys
I=[cv2.imread(f) for f in sys.argv[2:]]
cv2.imwrite(sys.argv[1],np.vstack(I) if I[0].shape[1]>I[0].shape[0] else np.hstack(I))" "$@"
