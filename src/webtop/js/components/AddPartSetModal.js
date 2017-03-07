/**
 * Created by benyue.liu on 2016/12/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Radio,Select,Input,message} from 'antd';
const confirm = Modal.confirm;
const Option = Select.Option;
import AddPartGroupModal from "./AddPartGroupModal";
import * as partGroupsApi from "../apis/partGroupsApi";

class AddPartSetModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            name: null,
            groupId: null,
            partGroupModalVisible: false
        };
    }

    render(){
        const {lang,visible,partGroups} = this.props;
        const {name,groupId,partGroupModalVisible} = this.state;
        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 14 },
        };

        const formItemLayoutSelect = {
            labelCol: { span: 5 },
            wrapperCol: { span: 19 },
        };

        const options = [];
        partGroups && partGroups.forEach(group => {
            const id = group.get('id');
            options.push(<Option key={id} value={""+ id}>{group.get('name')}</Option>);
        });

        return (
            <Modal maskClosable={false} title={lang.partMessage} visible={visible} onOk={this.handleSetPartOk.bind(this)} onCancel={this.handleSettingCancel.bind(this)}>
                <div className="v-modal-body-padding" style={{height: 400}}>
                    <Form horizontal>
                        <Form.Item {...formItemLayout} label={lang.name}>
                            <Input value={name} placeholder={lang.partName} onChange={this.handlePartNameChange.bind(this)}/>
                        </Form.Item>
                        <Form.Item {...formItemLayoutSelect} label={lang.group}>
                            <Select value={groupId} placeholder={lang.selectGroup} style={{width: 295}}
                                    onChange={this.handleSelectGroupChange.bind(this)}>
                                {options}
                            </Select>
                            <Button onClick={this.handleAddPartGroupClick.bind(this)} style={{float: 'right'}}>{lang.newAddGroup}</Button>
                        </Form.Item>
                    </Form>
                    <AddPartGroupModal visible={partGroupModalVisible}
                                       onChange={this.handleSetPartGroupChange.bind(this)} onShowModal={this.handleHideSetPartGroupModal.bind(this)}/>
                </div>
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps){
        const {visible,part} = nextProps;
        const {name,id,groupId} = part || {};
        if(visible != this.props.visible && visible){
            this.setState({
                name: name,
                groupId: groupId
            });
        }
    }

    handleAddPartGroupClick(){
        this.setState({
            partGroupModalVisible: true
        });
    }

    handlePartNameChange(e){
        this.setState({
            name: e.target.value
        });
    }

    handleSelectGroupChange(value){
        this.setState({
            groupId: value
        });
    }

    handleSetPartOk(){
        const {onChange,onShowModal} = this.props;
        const {name,groupId} = this.state;
        if(onChange){
            let obj = {
                code: name,
                name,
                groupId
            };
            onChange(obj);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSettingCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleSetPartGroupChange(value){
        const {setError,lang,listPartsRequest} = this.props;
        if(!value){
            return;
        }
        const options = {
            group: {
                category: 'Part',
                code: value,
                name: value
            }
        };
        partGroupsApi.createPartGroup(options).then(({response,body}) => {
            if(this.isMountedFlag){
                message.success(lang.addSuccessfully);
            }
        }).then(() => {
            listPartsRequest();
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
            }
        });
    }

    handleHideSetPartGroupModal(){
        this.setState({
            partGroupModalVisible: false
        });
    }
}

export default reduxUtility.connectComponent({
    component: AddPartSetModal,
    stateProps: [
        'lang',
        'partGroups',
        'parts',
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});