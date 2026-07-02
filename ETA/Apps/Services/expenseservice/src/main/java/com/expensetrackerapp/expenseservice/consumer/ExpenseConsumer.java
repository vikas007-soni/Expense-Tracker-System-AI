package com.expensetrackerapp.expenseservice.consumer;

import com.expensetrackerapp.expenseservice.dto.ExpenseDto;
import com.expensetrackerapp.expenseservice.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class ExpenseConsumer
{

    private ExpenseService expenseService;

    @Autowired
    ExpenseConsumer(ExpenseService expenseService){
        this.expenseService = expenseService;
    }

    @KafkaListener(topics = "${spring.kafka.topic-json.name}", groupId = "${spring.kafka.consumer.group-id}")
    public void listen(ExpenseDto eventData) {
        // Todo: Make it transactional, and check if duplicate event (Handle idempotency)
        expenseService.createExpense(eventData);
    }

    @KafkaListener(topics = "${spring.kafka.topic-dlq.name}" , groupId = "spring.kafka.consumer.dlq-group-id")
    public void listenDLQ(ExpenseDto eventData)
    {
        System.out.println("DLQ Event Received : " + eventData);
    }
}
