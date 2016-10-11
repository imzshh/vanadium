/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as permissionsApi from '../apis/partsPermissionsApi';
import {partPermissionsTree} from '../tree/partPermissionsTree';
import PartPermissionsTree from '../components/PartPermissionsTree';
import {Menu,Button,Tree,message} from 'antd';
const TreeNode = Tree.TreeNode;

class BatchPartPermissionsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            users: null,
            selectedPermissionsKeys: [],
            selectedPartsKeys: [],
            permissions: []
        }
    }

    render(){
        const {lang,groups} = this.props;
        const {selectedPermissionsKeys,selectedPartsKeys,users} = this.state;
        if (!groups || !groups.count()) {
            return null;
        }
        const loopGroupsTree = groups => {
            let groupsTree = [];
            groups.map((group) => {
                const subGroups = group.get('subGroups');
                const key = group.get('type') + '_'+ group.get('id');
                let treeHtml = <TreeNode key={key} title={group.get('code')} />;
                if (subGroups) {
                    treeHtml = <TreeNode key={key} title={group.get('code')}>
                            {loopGroupsTree(subGroups)}
                        </TreeNode>;
                }
                groupsTree.push(treeHtml);
            });
            return groupsTree;
        };
        if(users && users.length){
            users.forEach(user => {

            });
        }
        return (
            <div>
                <div className='v-left-form'>
                    <Tree checkable multiple defaultExpandAll
                          onCheck={this.handlePartsTreeCheck.bind(this)} checkedKeys={selectedPartsKeys}>
                        {loopGroupsTree(groups)}
                    </Tree>
                </div>
                <div className='v-right-chart'>
                    <PartPermissionsTree data={partPermissionsTree} selectedKeys={selectedPermissionsKeys} onChange={this.handlePermissionsChange.bind(this)}>

                    </PartPermissionsTree>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {groups,listGroupsRequest} = this.props;
        if(!groups.count()){
            listGroupsRequest();
        }
    }

    componentWillReceiveProps(nextProps){
        const {groups,listGroupsRequest} = nextProps;
        if(!groups.count()){
            listGroupsRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handlePartsTreeCheck(keys){
        this.setState({
            selectedPartsKeys: keys
        });
    }

    handlePermissionsChange(keys){
        this.setState({
            selectedPermissionsKeys: keys
        });
    }

    saveUserPermissionsSet(){
        const {lang,setError} = this.props;
        const {permissions} = this.state;
        const options = {
            permissions: permissions
        };
        permissionsApi.addPartPermissions(options).then(({request,body}) => {
            if(this.isMountedFlag){
                message.success(lang.editSuccessfully);
            }
        }).catch(err => {
            setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: BatchPartPermissionsPage,
    stateProps: [
        'lang',
        'groups'
    ],
    actionProps: [
        'setError',
        'listGroupsRequest'
    ]
});