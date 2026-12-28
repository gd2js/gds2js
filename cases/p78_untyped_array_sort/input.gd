var a: Array = [1, 2, 2, 2, 3]
print("bsearch default=", a.bsearch(2), " false=", a.bsearch(2, false), " true=", a.bsearch(2, true))
print("bsearch missing 0=", a.bsearch(0), " 4=", a.bsearch(4), " 2.5=", a.bsearch(2.5))
var b: Array = [3, 1, 2]
b.sort()
print("sorted=", b, " min=", b.min(), " max=", b.max())
var c: Array = [3, 1, 2]
print("unsorted bsearch 2=", c.bsearch(2))
var d: Array = [true, false, true]
d.sort()
print("bool sorted=", d, " min=", d.min(), " max=", d.max())
var e: Array = [3.5, 1, 2.5]
e.sort()
print("numeric mixed=", e)
