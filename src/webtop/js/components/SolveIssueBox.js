/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Menu,Input,Button,Form,DatePicker,Select,Switch,Icon,message} from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
const create = Form.create;

class SolveIssuePlanForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            methodValue: '',
            stepValue: '',
            taskValue: '',
            impactOnProductionValue: '',
            timeValue: undefined,
            implementers: [],
            completeStatus: false,
            implementPersonId: ''
        };
    }

    render(){
        const {lang} = this.props;
        const {methodValue,stepValue,impactOnProductionValue,timeValue,implementers,implementPersonId,completeStatus,taskValue} = this.state;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 20,offset: 1}
        };
        const loopSelect = data => {
            if(!data){
                return null;
            }
            data.map((item) => {
                return <Option key={item.id}>{item.name}</Option>;
            })
        };
        return (
            <Form form={this.props.form} horizontal>
                <FormItem {...formItemLayout} label={lang.task}>
                    <Input value={taskValue} disabled={completeStatus} onChange={this.handleTaskDescriptionChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.method}>
                    <Input autosize={true} value={methodValue} type="textarea" disabled={completeStatus} onChange={this.handleMethodDescriptionChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.step}>
                    <Input autosize={true} value={stepValue} type="textarea" disabled={completeStatus} onChange={this.handleStepDescriptionChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.impactOnProduction}>
                    <Input autosize={true} value={impactOnProductionValue} type="textarea" disabled={completeStatus} onChange={this.handleImpactOnProductionDescriptionChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.endTime}>
                    <DatePicker showTime value={timeValue} format='yyyy-MM-dd HH:mm:ss' disabled={completeStatus} onChange={this.handleTimeSelect.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.implementPerson}>
                    <Select placeholder={lang.pleaseSelectImplementPerson} value={implementPersonId} disabled={completeStatus} onChange={this.handleSelectImplementPersonIdChange.bind(this)}>
                        {loopSelect(implementers)}
                    </Select>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.completed}>
                    <Switch checked={completeStatus} onChange={this.handleCompleteStatusChange.bind(this)} />
                </FormItem>
            </Form>
        )
    }

    handleTaskDescriptionChange(){
        this.setState({
            taskValue: e.target.value
        });
    }

    handleMethodDescriptionChange(e){
        this.setState({
            methodValue: e.target.value
        });
    }

    handleStepDescriptionChange(e){
        this.setState({
            stepValue: e.target.value
        });
    }

    handleImpactOnProductionDescriptionChange(e){
        this.setState({
            impactOnProductionValue: e.target.value
        });
    }

    handleTimeSelect(date,string){
        this.setState({
            timeValue: string || undefined
        });
    }

    handleSelectImplementPersonIdChange(e){
        this.setState({
            implementPersonId: e.target.value
        });
    }

    handleCompleteStatusChange(checked){
        this.setState({
            completeStatus: checked
        });
    }
}



class SolveIssueBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            verifyPersons: [],
            verifyPersonId: null,
            SolveIssuePlanForm: create()(SolveIssuePlanForm)
        };
    }

    render(){
        const {lang,style,formData} = this.props;
        const {verifyPersonId,verifyPersons} = this.state;
        const formItemLayout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21,offset: 1}
        };
        const loopSelect = data => {
            if(!data){
                return null;
            }
            data.map((item) => {
                return <Option key={item.id}>{item.name}</Option>;
            })
        };
        return (
            <div style={style}>
                <SolveIssuePlanForm lang={lang}/>
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.verifyPerson}>
                        <Select placeholder={lang.pleaseSelectVerifyPerson} value={verifyPersonId} onChange={this.handleSelectVerifyPersonIdChange.bind(this)}>
                            {loopSelect(verifyPersons)}
                        </Select>
                    </FormItem>
                </Form>
            </div>
        )
    }

    componentWillMount(){
        this.initPageSettingState(this.props);
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.formData != this.props.formData){
            this.initPageSettingState(nextProps);
        }
    }

    initPageSettingState(nowProps){
        const {formData} = nowProps;
        if(formData){
            this.setState({
                verifyPersonId: formData.verifyPersonId || null
            });
        }
    }

    handleSelectVerifyPersonIdChange(e){
        this.setState({
            verifyPersonId: e.target.value
        });
    }
}

export default reduxUtility.connectComponent({
    component: SolveIssueBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});