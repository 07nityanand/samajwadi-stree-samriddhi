package org.samriddhi.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Public React app at /; admin React app at /admin. */
@Controller
public class SpaController {
    @GetMapping({"/admin", "/admin/", "/admin/login", "/admin/applications", "/admin/applications/{id}",
            "/admin/users", "/admin/activity", "/admin/account"})
    String admin() {
        return "forward:/admin/index.html";
    }
}
