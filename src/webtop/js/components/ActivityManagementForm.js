/**
 * Created by benyue.liu on 2016/5/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Table,Form,Input,DatePicker,Radio,Row,Col,message,Modal} from 'antd';
import {addActivity,editActivity} from '../apis/activityManagementApi';
import SelectPointsForm from '../components/SelectPointsForm';

const createForm = Form.create;
const FormItem = Form.Item;
const RadioGroup = Radio.Group;

class ActivityManagementForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointsVisible: false,
            pointId: ''
        };
    }

    render(){
        let {lang,visible,activity,isAdd,level,points} = this.props;
        let {pointsVisible} = this.state;
        let disabled = true;
        if(level == "Point"){
            disabled = false;
        }
        let formTitle = lang.addActivity,titleValue = '',nextSampleCodeValue = '',contentValue = '';
        if(!isAdd){
            formTitle = lang.editActivity;
            if(!activity.key){
                return null;
            }
            titleValue = activity.title;
            nextSampleCodeValue = activity.nextSampleCode;
            contentValue = activity.content;
        }
        const {getFieldProps} = this.props.form;
        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 15 ,offset:1}
        };

        let createdAt = getFieldProps("createdAt",{

        });
        if(!isAdd&&activity.createdAt){
            createdAt = getFieldProps("createdAt",{
                initialValue: activity.createdAt
            });
        }
        let title = getFieldProps("title",{
            initialValue: titleValue
        });
        let nextSampleCode = getFieldProps("nextSampleCode",{
            initialValue: nextSampleCodeValue
        });
        let content = getFieldProps("content",{
            initialValue: contentValue
        });

        let columns = [{
            dataIndex: "name"
        }];

        return (
            <Modal title={formTitle} visible={visible}
                   onCancel={this.handleCancel.bind(this)} onOk={this.handleOk.bind(this)}>
                <Form form={this.props.form} horizontal>
                    <FormItem label={lang.title} {...formItemLayout}>
                        <Input {...title} type="text"/>
                    </FormItem>
                    <FormItem label={lang.createdAt} {...formItemLayout}>
                        <DatePicker {...createdAt} showTime format="yyyy-MM-dd HH:mm:sss"/>
                    </FormItem>
                    <FormItem label={lang.nextSampleCode} {...formItemLayout}>
                        <Input {...nextSampleCode} type="text"/>
                    </FormItem>
                    <FormItem label={lang.level} {...formItemLayout}>
                        <Col span='12'>
                            <RadioGroup onChange={this.handleRadioChange.bind(this)} defaultValue={level}>
                                <Radio key="a" value="Part">{lang.part}</Radio>
                                <Radio key="b" value="Point">{lang.monitoringPoints}</Radio>
                            </RadioGroup>
                        </Col>
                        <Col span='6'>
                            <Button onClick={this.handleAddPoints.bind(this)} disabled={disabled}>{lang.add}</Button>
                            <SelectPointsForm pointsVisible={pointsVisible} onSelectPoints={this.handleSelectedPoints.bind(this)} onDisplay={this.handleDisplayModal.bind(this)}/>
                        </Col>
                        <Col span='6'>
                            <Button onClick={this.handlerRemovePoint.bind(this)} disabled={disabled}>{lang.remove}</Button>
                        </Col>
                    </FormItem>
                    <FormItem label=' ' {...formItemLayout}>
                        <Table pagination={false} size='small' scroll={{ y: 200 }} showHeader={false} onRowClick={this.handleSelectPoint.bind(this)} dataSource={points} columns={columns} locale={{emptyText:''}} bordered/>
                    </FormItem>
                    <FormItem label={lang.content} {...formItemLayout}>
                        <Input {...content} type="textarea"/>
                    </FormItem>
                </Form>
            </Modal>
        )
    }

    handleAddPoints(){
        this.setState({
            pointsVisible: true
        });
    }

    handleDisplayModal(visible){
        this.setState({
            pointsVisible: visible
        });
    }

    handleSelectedPoints(selectedPoints){
        let {points} = this.props;
        let pointsList = [].concat(points);
        selectedPoints.forEach(item => {
            let index = this.handleGetPointsIndex(pointsList,item.key);
            if(index === -1){
                pointsList.push(item);
            }
        });
        this.props.onChangePoints(pointsList);
    }

    handleGetPointsIndex(points,key){
        let len = points.length,i = 0;
        for(i;i < len;i++ ){
            if(points[i].key == key) {
                return i;
            }
        }
        return -1;
    }

    handlerRemovePoint(){
        let {points} = this.props;
        let {pointId} = this.state;
        let pointList = [].concat(points);
        if(pointId){
            let index = this.handleGetPointsIndex(pointList,pointId);
            if(index !== -1){
                pointList.splice(index,1);
                this.props.onChangePoints(pointList);
            }
        }
    }

    handleSelectPoint(e){
        this.setState({
            pointId: e.key
        });
    }

    handleRadioChange(e){
        let radio = e.target.value;
        this.props.onChangeLevel(radio);
    }

    handleCancel(){
        this.props.onDisplay(false);
    }

    handleOk(){
        this.props.form.validateFields((errors, values) => {
            this.handleSave(values);
        });
    }

    handleSave(values){
        let {points,activity,modelId} = this.props;
        let {level} = this.state;
        let targets = [];
        if(level == "Point"){
            if(points.length){
                points.forEach(item => {
                    let obj = {
                        type: level,
                        id: item.key
                    };
                    targets.push(obj);
                });
            }
        }
        if(!modelId){
            return null;
        }
        let options = {
            modelId: modelId,
            activity: {
                title: values.title,
                createdAt: values.createdAt,
                nextSampleCode: values.nextSampleCode,
                content: values.content,
                targets: targets
            }
        };
        if(activity.key){
            options.activityId = activity.key;
            this.handleEditActivity(options);
        }else{
            this.handleAddActivity(options);
        }
    }

    handleAddActivity(options){
        addActivity(options).then(({response,body}) => {
            let {lang} = this.props;
            message.success(lang.addSuccessfully);
            this.handleCancel();
        }).then(() => {
            this.props.onListActivity(options.modelId);
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleEditActivity(options){
        editActivity(options).then(({response,body}) => {
            let {lang} = this.props;
            message.success(lang.editSuccessfully);
            this.handleCancel();
        }).then(() => {
            this.props.onListActivity(options.modelId);
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

ActivityManagementForm = createForm()(ActivityManagementForm);

export default reduxUtility.connectComponent({
    component: ActivityManagementForm,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});