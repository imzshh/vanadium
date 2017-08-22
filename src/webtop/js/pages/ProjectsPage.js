import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import { Icon, Tooltip, Form } from 'antd';

import AddPartSetModal from '../components/AddPartSetModal';
import ProjectsNavControl from '../components/ProjectsNavControl';
import PartsTree from '../components/PartsTree';

class ProjectsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isTree: false,
            AddPartSetModal: Form.create()(AddPartSetModal)
        }
    }

    render(){
        const { lang, routes, params, projects } = this.props;
        const { projectId } = this.props.params;
        const { isTree, addPartModalVisible, AddPartSetModal } = this.state;
        let current = '';
        if(routes[2] || projectId){
            current = routes[2] ? routes[2].path : projectId;
        }
        let projectsTreeHtml = '',
            pageStyle = 'v-normal-page-container';
        if(isTree){
            pageStyle = 'v-tree-page-container';
            projectsTreeHtml = <div className='v-page-left-tree'>
                    <div className="v-page-left-tree-btn">
                        <Tooltip placement="top" title={lang.addPart}>
                            <Icon type='plus' onClick={this.handleAddPartClick.bind(this)}></Icon>
                        </Tooltip>
                        <Tooltip placement="top" title={lang.closeNavigation}>
                            <Icon type='cross' onClick={this.handleTriggerShowProjectTree.bind(this)}></Icon>
                        </Tooltip>
                    </div>
                    <div className="v-page-left-tree-nodes">
                        <PartsTree projectId={projectId} onSelect={this.getProjectsTreeNode.bind(this)} />
                    </div>
                    <AddPartSetModal visible={addPartModalVisible} onCancel={this.handleCancelPartModal.bind(this)}/>
                </div>;
        }

        if(!projects || !projects.count()){
            return null;
        }

        return(
            <div className="v-app-wrap">
                <ProjectsNavControl routes={routes} current={current} params={params} onChange={this.handleGetProject.bind(this)} 
                                showTree={isTree} context={this.context} onTrigger={this.showProjectsTreeCard.bind(this)}/>
                <div className={pageStyle}>
                    {projectsTreeHtml}
                    <div style={{marginTop: 90,height: '100%'}}>
                        {this.props.children}
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let isShow = webtop.getLocalStorageItem('partPage_tree');
        if(!isShow || isShow == 'false'){
            isShow = false;
        }else if(isShow == 'true'){
            isShow = true;
        }
        this.setState({
            isTree: isShow
        });
    }

    handleAddPartClick(){
        this.setState({
            addPartModalVisible: true,
            AddPartSetModal: Form.create()(AddPartSetModal)
        });
    }

    handleCancelPartModal(){
        this.setState({
            addPartModalVisible: false
        });
    }

    handleTriggerShowProjectTree(){
        const {isTree} = this.state;
        webtop.setLocalStorageItem('partPage_tree','' + !isTree);
        this.setState({
            isTree: !isTree
        });
    }

    showProjectsTreeCard(){
        const {isTree} = this.state;
        webtop.setLocalStorageItem('partPage_tree',''+ !isTree);
        this.setState({
            isTree: !isTree
        });
    }

    getProjectsTreeNode(key){
        if(key[0]){
            let nodes = key[0].split('_');
            if(nodes[0] == 'project'){
                this.changeProjectIdInLocationUrl(nodes[1]);
            }else if(nodes[0] == 'part'){
                this.context.router.push(`/parts/${nodes[1]}`);
            }
        }
    }

    handleGetProject(project){
        const { projectId } = project || {};
        projectId && this.changeProjectIdInLocationUrl(projectId);
    }

    changeProjectIdInLocationUrl(id){
        const {routes,projects,appState,lang} = this.props;
        let url = `/projects/${id}`;
        const navList = webtop.getProjectsSubNav({appState,projects,projectId:id,url: url + '/',lang});
        if(routes){
            if(routes.length == 2){
                if(navList && navList.length){
                    url = url + `/${navList[0].id}`;
                }
            }else if(routes.length == 3){
                let path = this.getCurrentRoutePath(routes[2].path);
                if(path){
                    url = url + '/' + path;
                }
            }else if(routes.length == 4){
                let path2 = this.getCurrentRoutePath(routes[2].path);
                let path3 = this.getCurrentRoutePath(routes[3].path);
                if(path2){
                    url = url + '/' + path2;
                    if(path3){
                        url = url + '/' + path3;
                    }
                }
            }
        }
        this.context.router.push(url);
    }

    getCurrentRoutePath(path){
        let newPath = path;
        if(!newPath){
            return newPath;
        }
        if(newPath.indexOf('/') != -1){
            const pathList = path.split('/');
            newPath = pathList[0];
            if(newPath && newPath.indexOf(':') != -1){
                newPath = '';
            }
        }else if(newPath.indexOf(':') != -1){
            newPath = '';
        }
        return newPath;
    }
}

ProjectsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ProjectsPage,
    stateProps: [
        'lang',
        'projects',
    ],
    actionProps: [
        'listPartsRequest'
    ]
});