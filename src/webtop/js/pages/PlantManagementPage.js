/**
 * Created by benyue.liu on 2017/7/19.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';
import { Button, Menu, message, Modal, Form, Input, InputNumber, Select } from 'antd';
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const confirm = Modal.confirm;
const Option = Select.Option;

import * as plantApi from '../apis/plantApi';

class PlantManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            plantCode: null,
            plantName: null,
            plantCategory: 'MotorFactory',
            isSubmitting: false,
            isDeleting: false,
            isPlantsLoading: false,
        };
    }

    render() {
        const { lang, plants, appState } = this.props;
        const { plantId } = this.props.params;
        const { plantCode, plantName, plantOrder, plantCategory, isSubmitting, isDeleting, isPlantsLoading } = this.state;

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 16 },
        };
        const btnLayout = {
            wrapperCol: { span: 16, offset: 8 },
        };

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'plant', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handleAddPlant.bind(this)}>
                        {lang.add}
                    </Button>
                    <Button loading={isDeleting} disabled={isDeleting} onClick={this.handleDeletePlant.bind(this)}>
                        {lang.delete}
                    </Button>
                </div>
                {isPlantsLoading ? (
                    <div className="v-setting-left-nav">
                        <LoadingControl isLoading={isPlantsLoading} />
                    </div>
                ) : (
                    <div className="v-setting-left-nav">
                        {plants && plants.count() ? (
                            <Menu selectedKeys={[plantId]} onClick={this.handleSelectPlant.bind(this)}>
                                {plants.map((item) => {
                                    const plantId = item.get('id');
                                    const plantName = item.get('name');
                                    return (
                                        <MenuItem key={plantId} id={plantId}>
                                            {plantName}
                                        </MenuItem>
                                    );
                                })}
                            </Menu>
                        ) : (
                            <div className="v-no-data-prompt">{lang.noData}</div>
                        )}
                    </div>
                )}
                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <Form>
                            <FormItem {...formItemLayout} label={lang.type} required>
                                <Select value={plantCategory} onChange={this.handleListenCategoryChange.bind(this)}>
                                    <Option value="MotorFactory">{lang.motorFactory}</Option>
                                    <Option value="Supplier">{lang.supplier}</Option>
                                </Select>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.NO} required>
                                <Input value={plantCode} onChange={this.handleListenCodeChange.bind(this)} />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.name} required>
                                <Input value={plantName} onChange={this.handleListenNameChange.bind(this)} />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.order} required>
                                <InputNumber value={plantOrder} onChange={this.handleListenOrderChange.bind(this)} />
                            </FormItem>
                            <FormItem {...btnLayout}>
                                <Button type="primary" loading={isSubmitting} disabled={isSubmitting} onClick={this.handlerSavePlantSetting.bind(this)}>
                                    {lang.save}
                                </Button>
                            </FormItem>
                        </Form>
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { plants } = this.props;
        if (!plants || !plants.count()) {
            this.getPlants();
        }
    }

    componentDidUpdate(nextProps) {
        const { plants } = this.props;
        const { plantId } = this.props.params;
        if (plants != nextProps.plants) {
            this.setInitPlant();
        }
        if (plantId != nextProps.params.plantId) {
            if (plantId) {
                this.setInitPlant();
            } else {
                this.setState({
                    plantCode: null,
                    plantName: null,
                    plantCategory: 'MotorFactory',
                });
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    setInitPlant() {
        const { plants } = this.props;
        const { plantId } = this.props.params;
        const plant = plants && plantId && plants.find((item) => plantId == item.get('id'));
        if (plant) {
            this.setState({
                plantCode: plant.get('code'),
                plantName: plant.get('name'),
                plantOrder: plant.get('order'),
                plantCategory: plant.get('category') || 'MotorFactory',
            });
        }
    }

    handleAddPlant() {
        this.context.router.push(`/admin/plants`);
    }

    handleListenCategoryChange(value) {
        this.setState({
            plantCategory: value,
        });
    }

    handleListenCodeChange(e) {
        this.setState({
            plantCode: e.target.value,
        });
    }

    handleListenNameChange(e) {
        this.setState({
            plantName: e.target.value,
        });
    }

    handleListenOrderChange(value) {
        this.setState({
            plantOrder: value,
        });
    }

    handleSelectPlant(e) {
        this.context.router.push(`/admin/plants/${e.key}`);
    }

    handleDeletePlant() {
        const { lang } = this.props;
        const { plantId } = this.props.params;
        if (!plantId) {
            message.error(lang.selectDeletePlant);
            return;
        }
        if (this.state.isDeleting) {
            return;
        }
        confirm({
            title: lang.confirmDeletePlant,
            onOk: () => {
                this.setState(
                    {
                        isDeleting: true,
                    },
                    () => {
                        this.deletePlantRequest(plantId);
                    },
                );
            },
            onCancel() {},
        });
    }

    getPlants() {
        const { listPlantsRequest } = this.props;
        this.setState(
            {
                isPlantsLoading: true,
            },
            () => {
                listPlantsRequest(() => {
                    this.setState({
                        isPlantsLoading: false,
                    });
                });
            },
        );
    }

    deletePlantRequest(plantId) {
        const { lang, setError } = this.props;
        plantApi
            .deletePlant(plantId)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        plantCode: null,
                        plantName: null,
                        plantOrder: 0,
                        plantCategory: null,
                        isDeleting: false,
                    });
                    this.context.router.push(`/admin/plants`);
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getPlants();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isDeleting: false,
                    });
                    setError(err);
                }
            });
    }

    handlerSavePlantSetting() {
        const { lang } = this.props;
        const { plantId } = this.props.params;
        const { plantCode, plantName, plantOrder, plantCategory, isSubmitting } = this.state;
        if (!plantCategory) {
            message.error(lang.noSettingType);
            return;
        }
        if (!plantCode) {
            message.error(lang.codeNotNull);
            return;
        }
        if (!plantName) {
            message.error(lang.nameNotNull);
            return;
        }
        const plant = {
            code: plantCode,
            name: plantName,
            order: plantOrder,
            category: plantCategory,
        };
        const options = {
            plant: plant,
        };
        if (plantId) {
            options.plantId = plantId;
            !isSubmitting &&
                this.setState(
                    {
                        isSubmitting: true,
                    },
                    () => {
                        this.editPlantRequest(options);
                    },
                );
        } else {
            this.createPlantRequest(options);
        }
    }

    editPlantRequest(plant) {
        const { lang, setError } = this.props;
        plantApi
            .editPlant(plant)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                    });
                    message.success(lang.editSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getPlants();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isSubmitting: false,
                    });
                    setError(err);
                }
            });
    }

    createPlantRequest(plant) {
        const { lang, setError } = this.props;
        plantApi
            .createPlant(plant)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const plantId = body.plant && body.plant.id;
                    this.context.router.push(`/admin/plants/${plantId}`);
                    message.success(lang.addSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && this.getPlants();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                }
            });
    }
}

PlantManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: PlantManagementPage,
    stateProps: ['lang', 'appState', 'plants'],
    actionProps: ['setError', 'listPlantsRequest'],
});
