/**
 * Created by benyue.liu on 2016/5/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,DatePicker,message,Modal} from 'antd';
import {addActivity,editActivity} from '../apis/activityApi';
import ActivityTargetsFormControl from '../components/ActivityTargetsFormControl';
import VForm from '../components/VForm';
import moment from "moment";

class ActivityManagementForm extends Component {

    render(){
        let {lang,activity,partId} = this.props;
        const {createdAt} = activity || {};
        const createdAtValue = createdAt ? moment(createdAt,"YYYY-MM-DD HH:mm:ss") : null;
        let formData = {createdAt:createdAtValue};
        if(activity){
            formData = Object.assign({},activity,{createdAt:createdAtValue});
        }
        let items = [{
            id: 'title',
            label: lang.title
        },{
            id: 'createdAt',
            label: lang.time,
            controlType: DatePicker,
            controlPropsMapper: (controlProps, data) => {
                controlProps.format = "YYYY-MM-DD HH:mm:ss";
                controlProps.showTime = true;
                return controlProps;
            }
        },{
            id: 'nextSampleCode',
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
                <VForm items={items} actions={actions} data={formData} onSubmitData={this.handleSave.bind(this)}></VForm>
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
        if(!values.createdAt)
        {
            message.error(lang.pleaseSelectTime);
            return null;
        }
        let targets = values.targets;
        let exitTargetTypeIsPart = false;
        
        if(targets){
            targets.forEach(item => {
                if(item.type == "Part"){
                    exitTargetTypeIsPart = true;
                }
            });

            if(!exitTargetTypeIsPart){
                let obj = {
                    type: "Part",
                    id: modelId
                };
                targets.push(obj);
            }
        }
        else{
            targets = [{
                type: "Part",
                id: modelId
            }];
        }

        let options = {
            modelId: modelId,
            activity: {
                title: values.title || '',
                createdAt: values.createdAt ? values.createdAt.format("YYYY-MM-DD HH:mm:ss") : '',
                targets: targets,
                detail : {
                    content: values.content || '',
                    nextSampleCode: values.nextSampleCode || '',
                }
            }
        };
        if(activity.key){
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