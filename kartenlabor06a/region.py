import numpy as np
# Map image registration (589 x 1280 screenshot). Columns at the inner edge
# of the red brush, from south to north. Leave the southern fields intact.
pixels=np.array([[964,12,579],[891,12,579],[874,95,579],[838,102,579],
                 [652,114,579],[610,151,579],[595,167,398],[548,202,319],
                 [487,229,319],[449,242,325],[399,242,354]])
z=4+np.arange(-125,125)*8
a,b=[np.interp(682-z*565/1992,pixels[::-1,0],(pixels[::-1,k]-295)*1992/567)
     for k in (1,2)]
left=np.maximum(0,np.ceil((a+996)/8)).astype(int)
right=np.minimum(249,np.floor((b+996)/8)).astype(int)
# Keep whole DGM cells, with one continuous run per row.
lo=np.maximum(left[:-1],left[1:])
hi=np.minimum(right[:-1],right[1:])
