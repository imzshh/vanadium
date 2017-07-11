/**
 * Created by benyue.liu on 2016/5/24.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,DatePicker,message,Modal} from 'antd';
import {addActivity,editActivity} from '../apis/activityApi';
import ActivityTargetsFormControl from '../components/ActivityTargetsFormControl';
import VForm from '../components/VForm';
import moment from "moment";

class ActivityManagementForm extends Component {

    render(){
        let {lang,activity,partId} = this.props;
        const {occurredAt} = activity || {};
        const occurredAtValue = occurredAt ? moment(occurredAt,"YYYY-MM-DD HH:mm:ss") : null;
        let formData = {occurredAt:occurredAtValue};
        if(activity){
            formData = Object.assign({},activity,{occurredAt:occurredAtValue});
        }
        let items = [{
            id: 'title',
            label: lang.title
        },{
            id: 'occurredAt',
            label: lang.time,
            controlType: DatePicker,
            controlPropsMapper: (controlProps, data) => {
                controlProps.format = "YYYY-MM-DD HH:mm:ss";
                controlProps.showTime = true;
                controlProps.style = {width: '100%'};
                return controlProps;
            }
        },{
            id: 'nextCycleCode',
            label: lang.nextSampleCode
        },{
            id: 'targets',
            label: lang.relevantPoints,
            controlType: ActivityTargetsFormControl,
            valuePropName: 'targets',
            trigger: 'onTargetsChange',
            controlPropsMapper: (controlProps, data) => {
                controlProps.modelId = partId;
                return controlProps;
            }
        },{
            id: 'content',
            label: lang.content
        }];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];

        return (
            <div className="v-modal-body-padding">
                <VForm items={items} actions={actions} data={formData} onSubmitData={this.handleSave.bind(this)}/>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const oldModelId = this.props.partId;
        const newModelId = nextProps.partId;
        if(oldModelId != newModelId){
            const {parts} = nextProps;
            const model = parts.getById(newModelId);
            if(model){
                const dimensions = model.get('dimensions');
                if (!dimensions) {
                    this.props.getModelDetailRequest({modelId:newModelId});
                }
            }
        }
    }

    shouldComponentUpdate(nextProps,nextState){
        return nextProps.partId != this.props.partId ||
            nextProps.activity != this.props.activity;
    }

    handleSave(values){
        let {lang, activity} = this.props;
        let modelId = this.props.partId;
        if(!modelId){
            return null;
        }
        if(!values.occurredAt)
        {
            message.error(lang.pleaseSelectTime);
            return null;
        }
        let targets = values.targets;
        let exitTargetTypeIsPart = false;
        
        if(targets){
            targets.forEach(item => {
                if(item.type == "Model"){
                    exitTargetTypeIsPart = true;
                }
            });

            if(!exitTargetTypeIsPart){
                let obj = {
                    type: "Model",
                    id: modelId
                };
                targets.push(obj);
            }
        }
        else{
            targets = [{
                type: "Model",
                id: modelId
            }];
        }

        let options = {
            modelId: modelId,
            activity: {
                title: values.title || '',
                occurredAt: values.occurredAt ? values.occurredAt.format("YYYY-MM-DD HH:mm:ss") : '',
                targets: targets,
                detail : {
                    content: values.content || '',
                    nextCycleCode: values.nextCycleCode || '',
                }
            }
        };
        if(activity && activity.key){
            options.activityId = activity.key;
            options.activity.id = activity.key;
            this.handleEditActivity(options);
        }else{
            this.handleAddActivity(options);
        }
    }

    handleAddActivity(options){
        addActivity(options).then(({response,body}) => {
            let {lang,onShowModal} = this.props;
            message.success(lang.addSuccessfully);
            if(onShowModal){
                onShowModal(false);
            }
        }).then(() => {
            this.props.onListActivity(options.modelId);
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleEditActivity(options){
        editActivity(options).then(({response,body}) => {
            let {lang,onShowModal} = this.props;
            message.success(lang.editSuccessfully);
            if(onShowModal){
                onShowModal(false);
            }
        }).then(() => {
            this.props.onListActivity(options.modelId);
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: ActivityManagementForm,
    stateProps: [
        'lang',
        'appState',
        'parts',
        'regions',
        'dimensions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});