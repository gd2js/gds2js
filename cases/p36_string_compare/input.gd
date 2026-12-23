var left: Array[String] = ["abc", "abc", "a", "", "A", "abc", "ab", "a10", "a2", "a01", "a1", "a.b", "_a", "a_b", "a1", "a1", "file2", "File10", "x.y", "x_", "a.1"]
var right: Array[String] = ["abd", "abc", "", "", "a", "ab", "abc", "a2", "a10", "a1", "a01", "a", "a", "ab", "a1", "a2", "file10", "file2", "x_", "x.y", "a.01"]
for i in left.size():
	print(left[i].casecmp_to(right[i]), "|", left[i].nocasecmp_to(right[i]), "|", left[i].naturalcasecmp_to(right[i]), "|", left[i].naturalnocasecmp_to(right[i]), "|", left[i].filecasecmp_to(right[i]), "|", left[i].filenocasecmp_to(right[i]))
var ids: Array[String] = ["$a", "_a", "é", "中", "a1", "1a", "á", "😀", "a-b", "A_b", "Ωmega"]
for s in ids:
	print(s.is_valid_unicode_identifier())
var ips: Array[String] = ["0.0.0.0", "1.2.3.4", "01.2.3.4", "1.2.3.4.5", " 1.2.3.4", "1.2.3.4 ", "255.255.255.255", "256.0.0.1", "1.2.3.-1", "1.2.3", "::", "::1", "fe80::1", "2001:db8::1", "::ffff:192.0.2.1", "1:2:3:4:5:6:7:8", "1:2:3:4:5:6:7:8:9", "gggg::1", "1::2::3", "::ffff:999.1.1.1", "fe80::1%eth0"]
for ip in ips:
	print(ip.is_valid_ip_address())
