/**
 * Created by benyue.liu on 2016/12/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Spin,Icon,Row,Col,message,Modal,Dropdown} from 'antd';
const confirm = Modal.confirm;

import AddPartSetModal from '../components/AddPartSetModal';
import PartGrid from '../components/PartGrid';
import AddPartGroupModal from '../components/AddPartGroupModal';
import * as modelApi from '../apis/modelApi';
import * as partsApi from '../apis/partsApi';
import * as partGroupsApi from '../apis/partGroupsApi';

class PartMessagePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentGroup: null,
            currentPart: null,
            addPartModalVisible: false,
            partGroupModalVisible: false
        };
    }

    render(){
        const {lang} = this.props;
        const {addPartModalVisible,currentPart,partGroupModalVisible,currentGroup} = this.state;
        const partGridStyle = {
            marginLeft: 0,
            marginRight: 0
        };
        const partGridAddStyle = {
            marginLeft: 0,
            marginRight: 0,
            marginTop: 10
        };
        const groupsList = this.parsePartGroups();
        const groupName = currentGroup ? currentGroup.name : '';
        return (
            <div className="v-app-wrap">
                <div className="v-main-container"  style={{paddingTop: '60px'}}>
                    <div className="v-part-message">
                        {groupsList}
                        <PartGrid data={[{id: "add",name:lang.addPart}]} icon={<Icon type="plus" />} span={6} gutter={16}
                              style={partGridAddStyle} onClick={this.handleAddPartClick.bind(this)}/>
                    </div>
                </div>
                <AddPartSetModal visible={addPartModalVisible} part={currentPart}
                                 onChange={this.handleSetPartChange.bind(this)} onShowModal={this.handleHideSetPartModal.bind(this)}/>
                <AddPartGroupModal visible={partGroupModalVisible} value={groupName}
                                   onChange={this.handleSetPartGroupChange.bind(this)} onShowModal={this.handleHideSetPartGroupModal.bind(this)}/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const {appState,loadAppInitialBootData,partGroups,listPartsRequest} = this.props;
        if (!appState.appLoaded) {
            loadAppInitialBootData();
        }
        if(!partGroups){
            listPartsRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(newProps) {
        const {appState, error,partGroups,listPartsRequest} = newProps;

        if (!appState.appLoaded) {
            return;
        }

        const {router} = this.context;
        const {currentUser} = appState;
        if (!currentUser) {
            router.push('/signin');
            return;
        }

        if (error && error !== this._lastError) {
            message.error(error.message);
            this._lastError = error;
        }
    }

    handleSetPartChange(obj){
        const {setError,lang} = this.props;
        if(obj && obj.name){
            let part = {};
            modelApi.createModel({model: obj}).then(({reponse,body}) => {
                if(this.isMountedFlag){
                    part = body.model;
                }
            }).then(() => {
                const options = {
                    groupId: obj.groupId,
                    partId: part.id
                };
                this.updateCurrentPartGroupRequest(options);
            }).catch(err => {
                setError(err);
            })
        }
    }

    handleHideSetPartModal(){
        this.setState({
            addPartModalVisible: false
        });
    }

    handleAddPartClick(){
        this.setState({
            currentPart: null,
            addPartModalVisible: true
        });
    }

    handleEditPartGroupClick(group){
        this.setState({
            currentGroup: group,
            partGroupModalVisible: true
        });
    }

    handleHideSetPartGroupModal(){
        this.setState({
            partGroupModalVisible: false
        });
    }

    handleDeletePartGroupClick(group){
        const {lang,setError,listPartsRequest} = this.props;
        confirm({
            title: lang.sureDeleteCurrentGroup,
            onOk: () => {
                partGroupsApi.deletePartGroup(group.id).then(({response,body}) => {
                    if(this.isMountedFlag){
                        message.success(lang.deletedSuccessfully);
                    }
                }).then(() => {
                    listPartsRequest();
                }).catch(err => {
                    if(this.isMountedFlag){
                        setError(err);
                    }
                });
            },
            onCancel() {},
        });
    }

    parsePartGroups(){
        const {partGroups,appState,lang} = this.props;
        const groupList = [],partsOfGroup = [];
        const isAdmin = webtop.isAdminUser(appState);
        const {groups,parts} = partGroups || {};
        if(groups){
            groups.forEach((group,index) => {
                const partList = [];
                const subItems = group.subItems;
                const groupMgrHtml = <ul className="v-group-edit-ul">
                    <li onClick={() => {this.handleEditPartGroupClick(group)}}>{lang.editGroup}</li>
                    <li onClick={() => {this.handleDeletePartGroupClick(group)}}>{lang.deleteGroup}</li>
                </ul>;
                groupList.push(<Row  key={'group'+ index} className='v-part-list-title'>
                    <Col span={4}>{group.name}</Col>
                    <Col span={16}>
                       <div className="v-group-line">

                       </div>
                    </Col>
                    <Col span={4} style={{cursor: 'pointer',textAlign: 'end'}}>
                        <Dropdown overlay={groupMgrHtml} trigger={['click']}>
                            <Icon type="down-circle-o"/>
                        </Dropdown>
                    </Col>
                </Row>);
                if (subItems){
                    subItems.forEach(subItem => {
                        partsOfGroup.push(subItem.id);
                        const {permissions,name} = this.getPartPermissionsByPartId(partGroups,subItem.id);
                        if(isAdmin || (permissions && permissions.length)){
                            partList.push({
                                id: subItem.id,
                                name: name
                            });
                        }
                    });
                }
                partList.length && groupList.push(<PartGrid data={partList} span={6} gutter={16} isLink={true} key={'part'+index}/>);
            });
        }
        if(parts){
            const partsOfNoGroup = [];
            parts.forEach(part => {
                const permissions = part.permissions;
                if(isAdmin || (permissions && permissions.length)){
                    if(partsOfGroup.indexOf(part.id) == -1){
                        partsOfNoGroup.push({
                            id: part.id,
                            name: part.name
                        });
                    }
                }
            });
            if(partsOfNoGroup.length){
                groupList.push(<ul className="v-part-list-title" key={'no-group'}>
                    {lang.noGroup}
                </ul>);
                groupList.push(<PartGrid data={partsOfNoGroup} span={6} gutter={16} isLink={true} key={'no-part'}/>);
            }
        }
        return groupList;
    }

    getPartPermissionsByPartId(partGroups,partId){
        let permissions = [],name = undefined;
        const {parts} = partGroups || {};
        if(parts){
            parts.forEach(part => {
                if(partId == part.id){
                    permissions = part.permissions;
                    name = part.name;
                }
            });
        }
        return {permissions,name};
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

    handleSetPartGroupChange(value) {
        const {setError, lang, listPartsRequest} = this.props;
        const {currentGroup} = this.state;
        const groupId = currentGroup ? currentGroup.id : '';
        if (!value) {
            return;
        }
        if (!groupId) {
            message.error(lang.noSelectGroup);
            return;
        }
        const options = {
            group: {
                category: 'Part',
                code: value,
                name: value,
                id: groupId
            }
        };
        partGroupsApi.editPartGroup(options).then(({response, body}) => {
            if (this.isMountedFlag) {
                message.success(lang.editSuccessfully);
            }
        }).then(() => {
            listPartsRequest();
        }).catch(err => {
            if (this.isMountedFlag) {
                setError(err);
            }
        });
    }
}

PartMessagePage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartMessagePage,
    stateProps: [
        'lang',
        'error',
        'appState',
        'partGroups'
    ],
    actionProps: [
        'setError',
        'listPartsRequest',
        'loadAppInitialBootData'
    ]
})