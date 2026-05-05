package com.fadd.dto;

import lombok.Data;
import java.util.List;

@Data
public class AggregateBanksRequest {
    private String name;
    private String description;
    private String topic;
    private List <String> bankIds;
}
