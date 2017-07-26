/**
 * Created by benyue.liu on 2017/1/5.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,Input,Button,Modal,Select,message} from 'antd';
const Option = Select.Option;
const confirm = Modal.confirm;

import * as partGroupsApi from '../apis/partGroupsApi';
import * as modelApi from '../apis/modelApi';

class PartGroupInformationPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            name: undefined,
            groupId: undefined,
            description: undefined
        };
    }

    render(){
        const {partGroups,lang} = this.props;
        const {name,groupId,description} = this.state;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 15 },
        };

        const formItemLayoutNotLabel = {
            wrapperCol: { span: 15 ,offset: 3},
        };
        const loopOptions = groups => {
            const options = [];
            if(!groups){
                return options;
            }
            groups.forEach(group => {
                options.push(<Option key={group.get('id')} value={""+ group.get('id')}>{group.get('name')}</Option>);
            });
            return options;
        };
        return (
            <div className="v-part-info-form-page">
                <div className="v-part-group-info">
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.name}>
                            <Input value={name} placeholder={lang.partName} onChange={this.handlePartNameChange.bind(this)}/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.description}>
                            <Input value={description} type="textarea" placeholder={lang.description} onChange={this.handlePartDescriptionChange.bind(this)}/>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.group}>
                            <Select onChange={this.handleSelectGroupChange.bind(this)} value={groupId} placeholder={lang.selectGroup}>
                                {loopOptions(partGroups)}
                            </Select>
                        </Form.Item>
                        <Form.Item {...formItemLayoutNotLabel}>
                            <Button onClick={this.handleSavePartGroupClick.bind(this)}>{lang.save}</Button>
                        </Form.Item>
                    </Form>
                    <div className="v-delete-part">
                        <label className="v-delete-part-title">{lang.deletePart}</label>
                        <p>
                            {lang.messageDeletePart}
                        </p>
                        <Button onClick={this.handleDeletePartClick.bind(this)} style={{color: 'red'}}>{lang.delete}</Button>
                    </div>
                </div>
            </div>
        )
    }


    componentWillMount(){
        const {partGroups,parts,params} = this.props;
        const {partName,groupId,description} = this.initFormValue(partGroups,parts,params.partId) || {};
        this.setState({
            name: partName,
            groupId: groupId,
            description: description
        });
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {partGroups,parts,listPartsRequest} = this.props;
        if(!partGroups || !partGroups.count() || !parts || !parts.count()){
            listPartsRequest();
        }
    }

    componentWillReceiveProps(nextProps){
        const {partGroups,parts,params} = nextProps;
        const isUpdateForm = partGroups != this.props.partGroups ||
            parts != this.props.parts ||
            params.partId != this.props.params.partId;
        if(isUpdateForm){
            const {partName,groupId,description} = this.initFormValue(partGroups,parts,params.partId) || {};
            this.setState({
                name: partName,
                groupId: groupId,
                description: description
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    initFormValue(partGroups,parts,partId){
        let partName = undefined,groupId = undefined,description = undefined;
        if(partGroups){
            partGroups.forEach(group => {
                const subItems = group.get('subItems');
                if(subItems){
                    subItems.forEach(item => {
                        if(item.get('id') == partId){
                            groupId = group.get('id') + '';
                        }
                    });
                }
            });
        }
        if(parts){
            parts.forEach(part => {
                if(part.get('id') == partId){
                    partName = part.get('name');
                    description = part.get('description');
                }
            });
        }
        return {partName,groupId,description};
    }

    handlePartNameChange(e){
        this.setState({
            name: e.target.value
        });
    }

    handlePartDescriptionChange(e){
        this.setState({
            description: e.target.value
        });
    }

    handleSelectGroupChange(value){
        this.setState({
            groupId: value
        });
    }

    handleDeletePartClick(){
        const {lang,listPartsRequest,setError} = this.props;
        const {partId} = this.props.params;
        confirm({
            title: lang.confirmDeletePart,
            onOk: () => {
                modelApi.deleteModel(partId).then(({response,body}) => {
                    if(this.isMountedFlag){
                        message.success(lang.deletedSuccessfully);
                    }
                }).then(() => {
                    listPartsRequest(()=> {
                        this.context.router.push('/parts');
                    });
                }).catch(err => {
                    if(this.isMountedFlag){
                        setError(err);
                    }
                });
            },
            onCancel() {},
        });
    }

    handleSavePartGroupClick(){
        this.updateCurrentPartGroup();
    }

    updateCurrentPartGroupRequest(options){
        const {setError,lang,listPartsRequest} = this.props;
        partGroupsApi.addPartInPartGroup(options).then(() => {
            if(this.isMountedFlag){
                message.success(lang.editSuccessfully);
            }
        }).then(() => {
            listPartsRequest();
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
            }
        });
    }

    updateCurrentPartGroup(){
        const {partGroups,parts,params,setError} = this.props;
        const {groupId,partName,description} = this.initFormValue(partGroups,parts,params.partId) || {};
        const {name} = this.state;
        const newGroupId = this.state.groupId;
        const newDescription = this.state.description;
        if(partName != name || description != newDescription){
            this.updatePartName();
        }
        if(newGroupId == groupId){
            return;
        }
        const options = {
            groupId: groupId,
            partId: params.partId
        };
        if(groupId){
            partGroupsApi.deletePartInPartGroup(options).then(() => {
                if(this.isMountedFlag){

                }
            }).then(() => {
                const updateData = {
                    groupId: newGroupId,
                    partId: params.partId
                };
                this.updateCurrentPartGroupRequest(updateData);
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            });
        }else{
            const updateData = {
                groupId: newGroupId,
                partId: params.partId
            };
            this.updateCurrentPartGroupRequest(updateData);
        }
    }

    updatePartName(){
        const {params,setError,lang} = this.props;
        const {name,description} = this.state;
        if(!name){
            message.error(lang.nameNotNull);
            return;
        }
        const options = {
            modelId: params.partId,
            model: {
                code: name,
                name: name,
                description: description
            }
        };
        modelApi.editModel(options).then(() => {
            if(this.isMountedFlag){
                message.success(lang.editSuccessfully);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                message.error(lang.editFailed);
                setError(err);
            }
        });
    }
}

PartGroupInformationPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartGroupInformationPage,
    stateProps: [
        'lang',
        'error',
        'appState',
        'partGroups',
        'parts',
    ],
    actionProps: [
        'setError',
        'listPartsRequest',
    ]
})