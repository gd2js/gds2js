var p := ^"a/b/c:d:e"
print(p.get_name_count(), "|", p.get_subname_count(), "|", p.get_name(0), "|", p.get_name(2), "|", p.get_subname(0), "|", p.get_subname(1))
print(p.get_concatenated_names(), "|", p.get_concatenated_subnames(), "|", p.is_absolute(), "|", p.is_empty())
print(p.slice(1), "|", p.slice(1, 2), "|", p.slice(-1), "|", p.slice(2, 4), "|", p.get_as_property_path())
var q := ^"/root/Node"
print(q.is_absolute(), "|", q.slice(1), "|", q.slice(0, 1), "|", q.get_as_property_path())
print(^"".is_empty(), "|", ^":x:y".get_concatenated_subnames(), "|", ^"a:b/c:d".slice(1))
