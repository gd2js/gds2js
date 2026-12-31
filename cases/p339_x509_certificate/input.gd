func run() -> void:
	var base := "res://tmp/p4-res/p339_x509_certificate/"
	var c = Crypto.new()
	var k = c.generate_rsa(1024)
	var cert = c.generate_self_signed_certificate(k, "CN=Test, O=Example", "20231114221320", "20270101000000")
	print("cert:", cert != null, "|", cert.get_class(), "|", cert.is_class("Resource"), "|", cert.is_class("RefCounted"))
	var path := base + "saved.pem"
	print("save:", cert.save(path))
	var text := FileAccess.get_file_as_string(path)
	print("file:", text.begins_with("-----BEGIN CERTIFICATE-----"), "|", text.contains("-----END CERTIFICATE-----"), "|", text.length() > 100)
	var cert2 = X509Certificate.new()
	var loadfile = cert2.load(path)
	var path2 := base + "resaved.pem"
	var save2 = cert2.save(path2)
	var text2 := FileAccess.get_file_as_string(path2)
	print("roundtrip:", loadfile, "|", save2, "|", text2 == text, "|", cert2.get_class(), "|", cert2.is_class("X509Certificate"))
	var fixture_text := FileAccess.get_file_as_string(base + "fixture.pem")
	var cert3 = X509Certificate.new()
	var loadfixture = cert3.load_from_string(fixture_text)
	var path3 := base + "fixture_resaved.pem"
	var save3 = cert3.save(path3)
	var text3 := FileAccess.get_file_as_string(path3)
	print("fixture:", loadfixture, "|", save3, "|", text3 == fixture_text, "|", text3.begins_with("-----BEGIN CERTIFICATE-----"))
	var certd = c.generate_self_signed_certificate(k)
	var pathd := base + "defaults.pem"
	var saved = certd.save(pathd)
	var textd := FileAccess.get_file_as_string(pathd)
	print("defaults:", certd != null, "|", certd.get_class(), "|", saved, "|", textd.begins_with("-----BEGIN CERTIFICATE-----"), "|", textd.contains("-----END CERTIFICATE-----"))

run()
